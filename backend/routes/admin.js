const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Case = require('../models/Case');
const Payment = require('../models/Payment');

// @route   GET /api/admin/advocates
// @desc    Get all advocates
// @access  Private/Admin
router.get('/advocates', protect, authorize('admin'), async (req, res) => {
  try {
    const advocates = await User.find({ role: 'advocate' }).select('-password');
    res.json({ success: true, advocates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/advocates/:id/status
// @desc    Approve/Reject advocate
// @access  Private/Admin
router.put('/advocates/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'active', 'inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const advocate = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password');

    if (!advocate) {
      return res.status(404).json({ success: false, message: 'Advocate not found' });
    }

    res.json({ success: true, advocate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/stats
// @desc    Get platform statistics
// @access  Private/Admin
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const totalAdvocates = await User.countDocuments({ role: 'advocate' });
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalJuniors = await User.countDocuments({ role: 'junior' });
    const totalCases = await Case.countDocuments();
    const activeCases = await Case.countDocuments({ status: { $in: ['Open', 'In Progress'] } });
    const totalPayments = await Payment.countDocuments();
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalAdvocates,
        totalClients,
        totalJuniors,
        totalCases,
        activeCases,
        totalPayments,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/activity
// @desc    Get recent platform activity
// @access  Private/Admin
router.get('/activity', protect, authorize('admin'), async (req, res) => {
  try {
    const recentCases = await Case.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('advocate', 'name')
      .populate('client', 'name');

    const recentPayments = await Payment.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('advocate', 'name')
      .populate('client', 'name');

    res.json({
      success: true,
      recentCases,
      recentPayments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;