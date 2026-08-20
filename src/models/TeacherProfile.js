'use strict';

const mongoose = require('mongoose');

const teacherProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    // Map where keys are Class/Catalog Names (e.g. "I-V") 
    // and values are arrays of Subject strings
    subjectsTaught: {
      type: Map,
      of: {
        type: [String],
        validate: {
          validator: (arr) => Array.isArray(arr) && arr.length > 0,
          message: 'Each class category must have at least one subject selected',
        },
      },
      required: [true, 'Subjects taught is required'],
      validate: {
        validator: (map) => map && map.size > 0,
        message: 'At least one class category must be specified',
      },
    },
    qualifications: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      required: [true, 'Experience years is required'],
      min: [0, 'Experience years cannot be negative'],
    },
    teachingMode: {
      type: String,
      enum: ['online', 'offline', 'both'],
      required: [true, 'Teaching mode is required'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
      default: '',
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Hourly rate is required'],
      min: [0, 'Hourly rate cannot be negative'],
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    enquiryCreditsBalance: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const TeacherProfile = mongoose.model('TeacherProfile', teacherProfileSchema);
module.exports = TeacherProfile;