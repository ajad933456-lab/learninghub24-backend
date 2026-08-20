'use strict';

const mongoose = require('mongoose');

const querySchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Query title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    board: {
      type: String,
      enum: ['CBSE', 'ICSE', 'State Board', 'IB', 'Cambridge', 'Other', ''],
      default: '',
    },
    class: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    preferredMode: {
      type: String,
      enum: ['online', 'offline', 'both'],
      default: 'both',
    },
    budget: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'moderated'],
      default: 'open',
    },
    // Teachers who have unlocked this query's contact info
    contactedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    moderationNote: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for teacher browsing filters
querySchema.index({ subject: 1, city: 1, status: 1 });
querySchema.index({ status: 1, createdAt: -1 });

const Query = mongoose.model('Query', querySchema);
module.exports = Query;
