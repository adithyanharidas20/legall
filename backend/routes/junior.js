const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Task = require('../models/Task');
const Case = require('../models/Case');

// @route   GET /api/junior/dashboard
// @desc    Get junior advocate dashboard data
// @access  Private/Junior
router.get('/dashboard', protect, authorize('junior'), async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments({ assignedTo: req.user.id });
    const pendingTasks = await Task.countDocuments({ assignedTo: req.user.id, status: 'Pending' });
    const inProgressTasks = await Task.countDocuments({ assignedTo: req.user.id, status: 'In Progress' });
    const completedTasks = await Task.countDocuments({ assignedTo: req.user.id, status: 'Completed' });
    const overdueTasks = await Task.countDocuments({ assignedTo: req.user.id, status: 'Overdue' });

    res.json({
      success: true,
      stats: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/junior/tasks
// @desc    Get all tasks for junior advocate
// @access  Private/Junior
router.get('/tasks', protect, authorize('junior'), async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id })
      .populate('case', 'caseNumber title')
      .populate('assignedBy', 'name')
      .sort({ deadline: 1 });
    
    res.json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/junior/tasks/:id
// @desc    Update task progress
// @access  Private/Junior
router.put('/tasks/:id', protect, authorize('junior'), async (req, res) => {
  try {
    const { status, progress, notes } = req.body;
    const task = await Task.findOne({ _id: req.params.id, assignedTo: req.user.id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (status) task.status = status;
    if (progress !== undefined) task.progress = progress;
    if (notes) task.notes = notes;
    if (status === 'Completed') task.completedAt = new Date();

    await task.save();

    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/junior/cases
// @desc    Get assigned cases
// @access  Private/Junior
router.get('/cases', protect, authorize('junior'), async (req, res) => {
  try {
    const cases = await Case.find({ assignedJuniors: req.user.id })
      .populate('advocate', 'name email')
      .populate('client', 'name')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, cases });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;