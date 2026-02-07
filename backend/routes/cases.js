const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Case = require('../models/Case');
const { body, validationResult } = require('express-validator');

// @route   GET /api/cases
// @desc    Get all cases (filtered by user role)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'advocate') {
      query.advocate = req.user.id;
    } else if (req.user.role === 'client') {
      query.client = req.user.id;
    } else if (req.user.role === 'junior') {
      query.assignedJuniors = req.user.id;
    }

    const cases = await Case.find(query)
      .populate('advocate', 'name email specialization')
      .populate('client', 'name email phone')
      .populate('assignedJuniors', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, cases });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/cases/:id
// @desc    Get case by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const caseData = await Case.findById(req.params.id)
      .populate('advocate', 'name email phone specialization')
      .populate('client', 'name email phone')
      .populate('assignedJuniors', 'name email')
      .populate('evidence');

    if (!caseData) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }

    // Check authorization
    if (
      req.user.role !== 'admin' &&
      caseData.advocate.toString() !== req.user.id &&
      caseData.client.toString() !== req.user.id &&
      !caseData.assignedJuniors.some(j => j._id.toString() === req.user.id)
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, case: caseData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/cases
// @desc    Create new case
// @access  Private/Advocate
router.post(
  '/',
  protect,
  authorize('advocate'),
  [
    body('caseNumber').notEmpty().withMessage('Case number is required'),
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('caseType').notEmpty().withMessage('Case type is required'),
    body('client').notEmpty().withMessage('Client is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const caseData = await Case.create({
        ...req.body,
        advocate: req.user.id,
      });

      res.status(201).json({ success: true, case: caseData });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// @route   PUT /api/cases/:id
// @desc    Update case
// @access  Private/Advocate
router.put('/:id', protect, authorize('advocate'), async (req, res) => {
  try {
    const caseData = await Case.findById(req.params.id);

    if (!caseData) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }

    if (caseData.advocate.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updatedCase = await Case.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, case: updatedCase });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/cases/:id
// @desc    Delete case
// @access  Private/Advocate
router.delete('/:id', protect, authorize('advocate'), async (req, res) => {
  try {
    const caseData = await Case.findById(req.params.id);

    if (!caseData) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }

    if (caseData.advocate.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await caseData.deleteOne();

    res.json({ success: true, message: 'Case deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;