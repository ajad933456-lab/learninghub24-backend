'use strict';

const mongoose = require('mongoose');

const contactUnlockSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    query: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Query',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    creditsSpent: {
      type: Number,
      default: 1,
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a teacher can only unlock a query once
contactUnlockSchema.index({ teacher: 1, query: 1 }, { unique: true });

const ContactUnlock = mongoose.model('ContactUnlock', contactUnlockSchema);
module.exports = ContactUnlock;
