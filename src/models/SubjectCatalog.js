'use strict';

const mongoose = require('mongoose');

/**
 * SubjectCatalog — one document per class.
 *
 * Example documents:
 *   { name: "Class 1",  subjects: ["Hindi", "English", "Math"] }
 *   { name: "Class 2",  subjects: ["Hindi", "English", "Math", "EVS"] }
 *   { name: "Class 10", subjects: ["Physics", "Chemistry", "Math", "English", "SST"] }
 *
 * `name` is unique so PATCH / DELETE can target a single class by name.
 */
const subjectCatalogSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Class name is required'],
      unique: true,
      trim: true,
    },
    subjects: {
      type: [String],
      required: [true, 'Subjects are required'],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'At least one subject must be specified',
      },
    },
  },
  {
    timestamps: true,
  }
);

const SubjectCatalog = mongoose.model('SubjectCatalog', subjectCatalogSchema);
module.exports = SubjectCatalog;
