'use strict';

const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Course title is required'],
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
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    mode: {
      type: String,
      enum: ['online', 'offline', 'both'],
      default: 'online',
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    board: {
      type: String,
      default: '',
    },
    class: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'English',
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    totalEnrolled: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

courseSchema.index({ subject: 1, isPublished: 1 });
courseSchema.index({ teacher: 1, isPublished: 1 });

const Course = mongoose.model('Course', courseSchema);
module.exports = Course;
