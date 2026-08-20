'use strict';

const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
      trim: true,
    },
    board: {
      type: String,
      required: [true, 'Board is required'],
      enum: ['CBSE', 'ICSE', 'State Board', 'IB', 'Cambridge', 'Other'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    subjectsInterested: {
      type: [String],
      required: [true, 'Subjects interested is required'],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'At least one subject must be specified',
      },
    },
    preferredMode: {
      type: String,
      enum: ['online', 'offline', 'both'],
      required: [true, 'Preferred mode is required'],
    },
    budgetRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
    },
    preferredLanguage: {
      type: [String],
      default: ['English'],
    },
    learningGoal: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
module.exports = StudentProfile;
