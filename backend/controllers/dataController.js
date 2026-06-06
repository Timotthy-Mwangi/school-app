const asyncHandler = require('express-async-handler');
const Student = require('../models/studentModel');
const Grade = require('../models/gradeModel');

const getAllClasses = asyncHandler(async (req, res) => {
  const classes = await Student.distinct('class');
  res.json(classes.sort());
});

const getStreamsByClass = asyncHandler(async (req, res) => {
  const { className } = req.params;
  if (!className) return res.status(400).json({ message: 'Class is required' });
  const divisions = await Student.distinct('division', { class: className });
  res.json(divisions.sort());
});

const getAllStreams = asyncHandler(async (req, res) => {
  const streams = await Student.distinct('division');
  res.json(streams.sort());
});

const getAllSubjects = asyncHandler(async (req, res) => {
  const subjects = await Grade.distinct('subject');
  res.json(subjects.sort());
});

module.exports = {
  getAllClasses,
  getStreamsByClass,
  getAllStreams,
  getAllSubjects
};
