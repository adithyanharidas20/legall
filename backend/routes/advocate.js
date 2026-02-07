const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Case = require('../models/Case');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Task = require('../models/Task');

// @route   GET /api/advocate/dashboard
// @desc    Get advocate dashboard data
// @access  Private/Advocate
router.get('/dashboard', protect, authorize('advocate'), async (req, res) => {
  try {
    const totalCases = await Case.countDocuments({ advocate: req.user.id });
    const activeCases = await Case.countDocuments({ advocate: req.user.id, status: { $in: ['Open', 'In Progress'] } });
    const totalClients = await Case.distinct('client', { advocate: req.user.id }).then(clients => clients.length);
    const totalJuniors = await User.countDocuments({ seniorAdvocate: req.user.id });
    const pendingPayments = await Payment.countDocuments({ advocate: req.user.id, status: { $in: ['created', 'pending'] } });
    const totalRevenue = await Payment.aggregate([
      { $match: { advocate: req.user.id, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalCases,
        activeCases,
        totalClients,
        totalJuniors,
        pendingPayments,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/advocate/clients
// @desc    Get all clients for advocate
// @access  Private/Advocate
router.get('/clients', protect, authorize('advocate'), async (req, res) => {
  try {
    const cases = await Case.find({ advocate: req.user.id }).populate('client', 'name email phone');
    const clientsMap = new Map();
    
    cases.forEach(c => {
      if (c.client && !clientsMap.has(c.client._id.toString())) {
        clientsMap.set(c.client._id.toString(), c.client);
      }
    });

    const clients = Array.from(clientsMap.values());
    res.json({ success: true, clients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/advocate/juniors
// @desc    Get all junior advocates
// @access  Private/Advocate
router.get('/juniors', protect, authorize('advocate'), async (req, res) => {
  try {
    const juniors = await User.find({ seniorAdvocate: req.user.id }).select('-password');
    res.json({ success: true, juniors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/advocate/juniors
// @desc    Add junior advocate
// @access  Private/Advocate
router.post('/juniors', protect, authorize('advocate'), async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const junior = await User.create({
      name,
      email,
      password,
      phone,
      role: 'junior',
      seniorAdvocate: req.user.id,
      status: 'active',
    });

    res.status(201).json({ success: true, junior });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/advocate/payments
// @desc    Get all payments for advocate
// @access  Private/Advocate
router.get('/payments', protect, authorize('advocate'), async (req, res) => {
  try {
    const payments = await Payment.find({ advocate: req.user.id })
      .populate('client', 'name email')
      .populate('case', 'caseNumber title')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;