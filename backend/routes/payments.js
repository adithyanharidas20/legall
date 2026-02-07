const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @route   POST /api/payments/create-order
// @desc    Create Razorpay order
// @access  Private/Client
router.post('/create-order', protect, authorize('client'), async (req, res) => {
  try {
    const { amount, advocate, caseId, paymentFor } = req.body;

    if (!amount || !advocate || !paymentFor) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const options = {
      amount: amount * 100,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    const invoiceNumber = `INV-${Date.now()}`;

    const payment = await Payment.create({
      razorpayOrderId: order.id,
      amount: amount,
      currency: 'INR',
      status: 'created',
      client: req.user.id,
      advocate,
      case: caseId || null,
      paymentFor,
      invoiceNumber,
    });

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      payment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/payments/verify
// @desc    Verify Razorpay payment
// @access  Private/Client
router.post('/verify', protect, authorize('client'), async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: 'paid',
          paymentDate: new Date(),
        },
        { new: true }
      );

      return res.json({ success: true, message: 'Payment verified successfully', payment });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/payments
// @desc    Get all payments (filtered by role)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'advocate') {
      query.advocate = req.user.id;
    } else if (req.user.role === 'client') {
      query.client = req.user.id;
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const payments = await Payment.find(query)
      .populate('client', 'name email')
      .populate('advocate', 'name email')
      .populate('case', 'caseNumber title')
      .sort({ createdAt: -1 });

    res.json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/payments/:id
// @desc    Get payment by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('client', 'name email phone')
      .populate('advocate', 'name email phone')
      .populate('case', 'caseNumber title');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    if (
      req.user.role !== 'admin' &&
      payment.client.toString() !== req.user.id &&
      payment.advocate.toString() !== req.user.id
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;