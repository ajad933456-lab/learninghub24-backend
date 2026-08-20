'use strict';

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: [true, 'Firebase UID is required'],
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    fullName: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      required: [true, 'Role is required'],
    },
    profileStatus: {
      type: String,
      enum: ['pending_details', 'pending_approval', 'active', 'rejected', 'suspended'],
      default: 'pending_details',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    lastLoginAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: enquiry credits balance (populated via EnquiryTransaction)
userSchema.virtual('enquiryCredits', {
  ref: 'EnquiryTransaction',
  localField: '_id',
  foreignField: 'teacher',
});

const User = mongoose.model('User', userSchema);
module.exports = User;
