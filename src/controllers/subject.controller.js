'use strict';

const subjectService = require('../services/subject.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/subjects
 * Public — returns all class documents for frontend dropdowns.
 * Response: { classes: [{ name, subjects, ... }, ...] }
 */
const getCatalog = catchAsync(async (req, res) => {
  const classes = await subjectService.getCatalog();
  // console.log("hello", classes)
  return sendSuccess(res, 200, 'Subject catalog fetched', { classes });
});

/**
 * GET /api/admin/subjects
 * Admin — returns all class documents with audit info.
 */
const getAdminCatalog = catchAsync(async (req, res) => {
  const classes = await subjectService.getAdminCatalog();
  return sendSuccess(res, 200, 'Admin subject catalog fetched', { classes });
});

/**
 * PUT /api/admin/subjects
 * Admin — replace the entire catalog (wipes old data and inserts fresh).
 */
const replaceCatalog = catchAsync(async (req, res) => {
  const classes = await subjectService.replaceCatalog(req.body.catalog);
  return sendSuccess(res, 200, 'Subject catalog replaced', { classes });
});

/**
 * PATCH /api/admin/subjects/:className
 * Admin — update (or create) subjects for a single class.
 */
const updateClassSubjects = catchAsync(async (req, res) => {
  const className = decodeURIComponent(req.params.className);
  const doc = await subjectService.updateClassSubjects(className, req.body.subjects);
  return sendSuccess(res, 200, `Subjects for "${className}" updated`, { class: doc });
});

/**
 * DELETE /api/admin/subjects/:className
 * Admin — remove a class from the catalog.
 */
const deleteClass = catchAsync(async (req, res) => {
  const className = decodeURIComponent(req.params.className);
  const doc = await subjectService.deleteClass(className);
  return sendSuccess(res, 200, `Class "${className}" removed from catalog`, { class: doc });
});

module.exports = {
  getCatalog,
  getAdminCatalog,
  replaceCatalog,
  updateClassSubjects,
  deleteClass,
};
