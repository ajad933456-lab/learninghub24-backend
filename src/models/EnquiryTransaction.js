'use strict';

const mongoose = require('mongoose');

const enquiryTransactionSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['credit', 'debit'],
      required: true,
    },
    credits: {
      type: Number,
      required: true,
      min: [1, 'Credits must be at least 1'],
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    // Reference to payment (for credit transactions)
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      default: null,
    },
    // Reference to contact unlock (for debit transactions)
    contactUnlock: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContactUnlock',
      default: null,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const EnquiryTransaction = mongoose.model('EnquiryTransaction', enquiryTransactionSchema);
module.exports = EnquiryTransaction;
