const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Evidence = require('../models/Evidence');
const multer = require('multer');
const { body, validationResult } = require('express-validator');

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// @route   GET /api/evidence
// @desc    Get all evidence (filtered by case)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { caseId } = req.query;

    if (!caseId) {
      return res.status(400).json({ success: false, message: 'Case ID is required' });
    }

    const evidence = await Evidence.find({ case: caseId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, evidence });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/evidence/:id
// @desc    Get evidence by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const evidence = await Evidence.findById(req.params.id)
      .populate('case')
      .populate('uploadedBy', 'name email');

    if (!evidence) {
      return res.status(404).json({ success: false, message: 'Evidence not found' });
    }

    res.json({ success: true, evidence });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/evidence
// @desc    Upload evidence
// @access  Private/Advocate/Junior
router.post(
  '/',
  protect,
  authorize('advocate', 'junior'),
  upload.single('file'),
  async (req, res) => {
    try {
      const { title, description, caseId, fileType, category, tags } = req.body;

      if (!title || !caseId) {
        return res.status(400).json({ success: false, message: 'Title and case ID are required' });
      }

      let fileData = null;
      let fileName = null;
      let fileSize = null;

      if (req.file) {
        fileData = req.file.buffer.toString('base64');
        fileName = req.file.originalname;
        fileSize = req.file.size;
      }

      const evidence = await Evidence.create({
        title,
        description,
        case: caseId,
        uploadedBy: req.user.id,
        fileType,
        fileName,
        fileData,
        fileSize,
        category,
        tags: tags ? JSON.parse(tags) : [],
      });

      res.status(201).json({ success: true, evidence });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// @route   DELETE /api/evidence/:id
// @desc    Delete evidence
// @access  Private/Advocate
router.delete('/:id', protect, authorize('advocate'), async (req, res) => {
  try {
    const evidence = await Evidence.findById(req.params.id);

    if (!evidence) {
      return res.status(404).json({ success: false, message: 'Evidence not found' });
    }

    await evidence.deleteOne();

    res.json({ success: true, message: 'Evidence deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;