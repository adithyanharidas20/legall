const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
    },
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileType: {
      type: String,
      enum: ['Document', 'Image', 'Video', 'Audio', 'Other'],
      default: 'Document',
    },
    fileName: {
      type: String,
      required: true,
    },
    fileData: {
      type: String,
    },
    fileSize: {
      type: Number,
    },
    category: {
      type: String,
      enum: ['Witness Statement', 'Contract', 'Photo', 'Medical Record', 'Financial', 'Other'],
      default: 'Other',
    },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Evidence', evidenceSchema);