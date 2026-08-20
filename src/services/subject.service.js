'use strict';

const SubjectCatalog = require('../models/SubjectCatalog');
const AppError = require('../utils/AppError');

/**
 * GET /api/subjects
 * Returns all class documents sorted by name.
 */
const getCatalog = async () => {
  const classes = await SubjectCatalog.find().sort({ name: 1 }).lean();
  console.log("hello1", classes);
  return classes;
};

/**
 * GET /api/admin/subjects
 * Returns all class documents with audit info.
 */
const getAdminCatalog = async () => {
  const classes = await SubjectCatalog.find().sort({ name: 1 }).lean();
  return classes;
};

/**
 * PUT /api/admin/subjects
 * Replace the entire catalog.
 * Drops all existing documents, then inserts the new set.
 *
 * @param {Object} catalog  e.g. { "Class 1": ["English", "Math"], "Class 2": [...] }
 */
const replaceCatalog = async (catalog) => {
  await SubjectCatalog.deleteMany({});

  const docs = Object.entries(catalog).map(([name, subjects]) => ({ name, subjects }));
  const inserted = await SubjectCatalog.insertMany(docs);

  return inserted;
};

/**
 * PATCH /api/admin/subjects/:className
 * Update (or create) subjects for a single class.
 *
 * @param {string}   className  e.g. "Class 5"
 * @param {string[]} subjects   e.g. ["English", "Math", "EVS"]
 */
const updateClassSubjects = async (className, subjects) => {
  const doc = await SubjectCatalog.findOneAndUpdate(
    { name: className },
    { name: className, subjects },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  return doc;
};

/**
 * DELETE /api/admin/subjects/:className
 * Remove a class document from the catalog.
 *
 * @param {string} className
 */
const deleteClass = async (className) => {
  const doc = await SubjectCatalog.findOneAndDelete({ name: className });
  if (!doc) throw new AppError(`Class "${className}" not found in catalog`, 404);
  return doc;
};

module.exports = {
  getCatalog,
  getAdminCatalog,
  replaceCatalog,
  updateClassSubjects,
  deleteClass,
};
