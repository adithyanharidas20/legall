const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Case = require('../models/Case');
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointments');
const User = require('../models/User');

// @route   GET /api/client/dashboard
// @desc    Get client dashboard data
// @access  Private/Client
router.get('/dashboard', protect, authorize('client'), async (req, res) => {
  try {
    const totalCases = await Case.countDocuments({ client: req.user.id });
    const activeCases = await Case.countDocuments({ client: req.user.id, status: { $in: ['Open', 'In Progress'] } });
    const totalPayments = await Payment.countDocuments({ client: req.user.id });
    const pendingPayments = await Payment.countDocuments({ client: req.user.id, status: { $in: ['created', 'pending'] } });
    const upcomingAppointments = await Appointment.countDocuments({ client: req.user.id, status: 'Confirmed', date: { $gte: new Date() } });

    res.json({
      success: true,
      stats: {
        totalCases,
        activeCases,
        totalPayments,
        pendingPayments,
        upcomingAppointments,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/client/cases
// @desc    Get all cases for client
// @access  Private/Client
router.get('/cases', protect, authorize('client'), async (req, res) => {
  try {
    const cases = await Case.find({ client: req.user.id })
      .populate('advocate', 'name email phone specialization')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, cases });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/client/payments
// @desc    Get all payments for client
// @access  Private/Client
router.get('/payments', protect, authorize('client'), async (req, res) => {
  try {
    const payments = await Payment.find({ client: req.user.id })
      .populate('advocate', 'name')
      .populate('case', 'caseNumber title')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/client/advocates
// @desc    Search advocates
// @access  Private/Client
router.get('/advocates', protect, authorize('client'), async (req, res) => {
  try {
    const { search, specialization } = req.query;
    let query = { role: 'advocate', status: 'approved' };

    if (specialization) {
      query.specialization = new RegExp(specialization, 'i');
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { specialization: new RegExp(search, 'i') },
      ];
    }

    const advocates = await User.find(query).select('-password');
    res.json({ success: true, advocates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;