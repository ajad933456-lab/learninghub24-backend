'use strict';

const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // optional — public/guest payments have no teacher
      index: true,
      sparse: true,
    },
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
    },
    paymentType: {
      type: String,
      enum: ['plan', 'custom', 'guest'],
      default: 'plan',
    },
    customDetails: {
      email: { type: String },
      number: { type: String },   // kept for authenticated custom payments
      phone: { type: String },    // used by public/guest payments
      fullName: { type: String },
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    razorpaySignature: {
      type: String,
      default: '',
    },
    baseAmount: {
      type: Number, // Base amount in paise (before GST)
      required: false,
    },
    gstAmount: {
      type: Number, // GST portion in paise (18% of baseAmount)
      required: false,
    },
    amount: {
      type: Number, // Total payable amount in paise (baseAmount + gstAmount)
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed', 'refunded'],
      default: 'created',
    },
    creditsGranted: {
      type: Number,
      default: 0,
    },
    paidAt: {
      type: Date,
    },
    notes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;
