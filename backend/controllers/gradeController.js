const asyncHandler = require('express-async-handler');
const Grade = require('../models/gradeModel');
const Student = require('../models/studentModel');
const { logAudit } = require('../middleware/authMiddleware');

// Teacher: Enter grades
const enterGrade = asyncHandler(async (req, res) => {
  const { 
    studentId, 
    subject, 
    examType, 
    examName, 
    marks, 
    maxMarks,
    remarks,
    class: className,
    division,
    academicYear,
    term
  } = req.body;

  const teacher = req.user;

  const grade = await Grade.create({
    student: studentId,
    subject,
    examType,
    examName,
    marks,
    maxMarks,
    remarks,
    enteredBy: teacher._id,
    class: className,
    division,
    academicYear,
    term
  });

  await logAudit(teacher._id, teacher.name, teacher.role, 'ENTER_GRADE', 'grades', {
    studentId,
    subject,
    examType,
    marks
  });

  res.status(201).json(grade);
});

// Get grades by student ID
const getGradesByStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId);
  if (!student) {
    res.status(404).json({ message: 'Student not found' });
    return;
  }

  const grades = await Grade.find({ student: req.params.studentId })
    .populate('enteredBy', 'name')
    .sort({ createdAt: -1 });

  res.json(grades);
});

// Get all grades
const getAllGrades = asyncHandler(async (req, res) => {
  const { examType, subject } = req.query;

  let query = {};
  if (examType) query.examType = examType;
  if (subject) query.subject = subject;

  const grades = await Grade.find(query)
    .populate('student', 'name studentID')
    .populate('enteredBy', 'name')
    .sort({ createdAt: -1 });

  res.json(grades);
});

// Get grades by class
const getGradesByClass = asyncHandler(async (req, res) => {
  const { className } = req.params;
  const { examType, subject } = req.query;

  let query = {};
  if (className) query.class = className;
  if (examType) query.examType = examType;
  if (subject) query.subject = subject;

  const grades = await Grade.find(query)
    .populate('student', 'name studentID')
    .populate('enteredBy', 'name');

  res.json(grades);
});

// Get grade summary for class
const getGradeSummary = asyncHandler(async (req, res) => {
  const { className, term } = req.params;

  const grades = await Grade.find({ class: className, term })
    .populate('student', 'name studentID');

  // Calculate summary
  const summary = grades.reduce((acc, grade) => {
    acc.totalMarks += grade.marks;
    acc.maxMarks += grade.maxMarks;
    acc.count += 1;
    return acc;
  }, { totalMarks: 0, maxMarks: 0, count: 0, average: 0 });

  summary.average = summary.count > 0 ? (summary.totalMarks / summary.maxMarks * 100).toFixed(2) : 0;

  res.json({ grades, summary });
});

// Update grade
const updateGrade = asyncHandler(async (req, res) => {
  const grade = await Grade.findById(req.params.id);

  if (!grade) {
    res.status(404).json({ message: 'Grade record not found' });
    return;
  }

  grade.marks = req.body.marks !== undefined ? req.body.marks : grade.marks;
  grade.maxMarks = req.body.maxMarks !== undefined ? req.body.maxMarks : grade.maxMarks;
  grade.remarks = req.body.remarks !== undefined ? req.body.remarks : grade.remarks;

  const updatedGrade = await grade.save();

  await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_GRADE', 'grades', {
    gradeId: grade._id,
    changes: req.body
  });

  res.json(updatedGrade);
});

// Delete grade (Admin only)
const deleteGrade = asyncHandler(async (req, res) => {
  const grade = await Grade.findById(req.params.id);

  if (!grade) {
    res.status(404).json({ message: 'Grade record not found' });
    return;
  }

  await grade.deleteOne();

  await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_GRADE', 'grades', {
    gradeId: req.params.id
  });

  res.json({ message: 'Grade record deleted' });
});

module.exports = {
  enterGrade,
  getGradesByStudent,
  getAllGrades,
  getGradesByClass,
  updateGrade,
  deleteGrade,
  getGradeSummary
};