const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema(
  {
    caseNumber: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    caseType: {
      type: String,
      required: true,
      enum: ['Criminal', 'Civil', 'Family', 'Corporate', 'Property', 'Tax', 'Other'],
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'On Hold', 'Closed', 'Won', 'Lost'],
      default: 'Open',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    advocate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    court: {
      type: String,
      trim: true,
    },
    nextHearing: {
      type: Date,
    },
    filingDate: {
      type: Date,
      default: Date.now,
    },
    closingDate: {
      type: Date,
    },
    assignedJuniors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    evidence: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Evidence',
      },
    ],
    history: [
      {
        date: { type: Date, default: Date.now },
        event: String,
        description: String,
      },
    ],
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Case', caseSchema);