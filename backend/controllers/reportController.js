const asyncHandler = require('express-async-handler');
const Grade = require('../models/gradeModel');
const Student = require('../models/studentModel');
const { logAudit } = require('../middleware/authMiddleware');

// Get merit report - highest/lowest performers
const getMeritReport = asyncHandler(async (req, res) => {
  const { examType, examName, class: className, division, subject, academicYear, term } = req.query;

  let query = {};
  if (examType) query.examType = examType;
  if (examName) query.examName = examName;
  if (className) query.class = className;
  if (division) query.division = division;
  if (subject) query.subject = subject;
  if (academicYear) query.academicYear = academicYear;
  if (term) query.term = term;

  const grades = await Grade.find(query)
    .populate('student', 'name studentID')
    .populate('enteredBy', 'name');

  if (!grades || grades.length === 0) {
    return res.status(404).json({ message: 'No grades found for the specified criteria' });
  }

  const report = {
    bySubject: {},
    byClass: {},
    byDivision: {},
    overall: { total: 0, average: 0, highest: null, lowest: null }
  };

  grades.forEach(grade => {
    const percentage = (grade.marks / grade.maxMarks) * 100;

    // By Subject
    if (!report.bySubject[grade.subject]) {
      report.bySubject[grade.subject] = { 
        total: 0, 
        average: 0, 
        highest: null, 
        highestPercentage: 0,
        lowest: null,
        lowestPercentage: 100 
      };
    }
    report.bySubject[grade.subject].total += grade.marks;
    report.bySubject[grade.subject].average = report.bySubject[grade.subject].total / grade.maxMarks * 100;
    if (percentage > report.bySubject[grade.subject].highestPercentage) {
      report.bySubject[grade.subject].highestPercentage = percentage;
      report.bySubject[grade.subject].highest = grade.student;
      report.bySubject[grade.subject].highestMarks = grade.marks;
    }
    if (percentage < report.bySubject[grade.subject].lowestPercentage) {
      report.bySubject[grade.subject].lowestPercentage = percentage;
      report.bySubject[grade.subject].lowest = grade.student;
      report.bySubject[grade.subject].lowestMarks = grade.marks;
    }

    // By Class
    if (!report.byClass[grade.class]) {
      report.byClass[grade.class] = { total: 0, average: 0, highest: null, lowest: null };
    }

    // By Division (Stream)
    const streamKey = `${grade.class}-${grade.division}`;
    if (!report.byDivision[streamKey]) {
      report.byDivision[streamKey] = { 
        total: 0, 
        average: 0, 
        highest: null, 
        highestPercentage: 0,
        lowest: null,
        lowestPercentage: 100 
      };
    }
    report.byDivision[streamKey].total += grade.marks;
    report.byDivision[streamKey].average = report.byDivision[streamKey].total / grade.maxMarks * 100;
    if (percentage > report.byDivision[streamKey].highestPercentage) {
      report.byDivision[streamKey].highestPercentage = percentage;
      report.byDivision[streamKey].highest = grade.student;
    }
    if (percentage < report.byDivision[streamKey].lowestPercentage) {
      report.byDivision[streamKey].lowestPercentage = percentage;
      report.byDivision[streamKey].lowest = grade.student;
    }

    // Overall
    report.overall.total += grade.marks;
    const overallPercentage = report.overall.total / grade.maxMarks * 100;
    if (overallPercentage > report.overall.highestPercentage || !report.overall.highestPercentage) {
      report.overall.highestPercentage = overallPercentage;
      report.overall.highest = grade.student;
    }
    if (overallPercentage < report.overall.lowestPercentage || !report.overall.lowestPercentage) {
      report.overall.lowestPercentage = overallPercentage;
      report.overall.lowest = grade.student;
    }
  });

  report.overall.average = report.overall.total / grades.length;

  await logAudit(req.user._id, req.user.name, req.user.role, 'VIEW_MERIT_REPORT', 'reports', {
    examType,
    class: className,
    division,
    subject
  });

  res.json({ gradesCount: grades.length, report });
});

// Get merit list by level (playgroup, pp1, pp2, grades 1-12)
const getMeritByLevel = asyncHandler(async (req, res) => {
  const { level, examType, subject, academicYear, term } = req.query;

  if (!level) {
    return res.status(400).json({ message: 'Level is required' });
  }

  const normalized = level.toLowerCase();
  let classes = [];
  if (normalized === 'playgroup') {
    classes = ['Playgroup'];
  } else if (normalized === 'pp1') {
    classes = ['PP1'];
  } else if (normalized === 'pp2') {
    classes = ['PP2'];
  } else if (normalized.match(/^grade\s*\d+$/)) {
    classes = ['Grade ' + normalized.replace(/[^0-9]/g, '')];
  } else if (normalized.match(/^grade\d+$/)) {
    classes = ['Grade ' + normalized.replace(/[^0-9]/g, '')];
  } else {
    classes = [level];
  }

  let query = { class: { $in: classes } };
  if (examType) query.examType = examType;
  if (subject) query.subject = subject;
  if (academicYear) query.academicYear = academicYear;
  if (term) query.term = term;

  const grades = await Grade.find(query)
    .populate('student', 'name studentID class division')
    .sort({ marks: -1 });

  const meritList = grades.map((grade, index) => ({
    rank: index + 1,
    student: grade.student,
    marks: grade.marks,
    maxMarks: grade.maxMarks,
    percentage: ((grade.marks / grade.maxMarks) * 100).toFixed(2),
    subject: grade.subject,
    examType: grade.examType
  }));

  await logAudit(req.user._id, req.user.name, req.user.role, 'VIEW_MERIT_BY_LEVEL', 'reports', {
    level,
    subject
  });

  res.json({ 
    level,
    totalStudents: grades.length,
    meritList,
    highest: meritList[0] || null,
    lowest: meritList[meritList.length - 1] || null
  });
});

// Get merit list by stream (class-division combination)
const getMeritByStream = asyncHandler(async (req, res) => {
  const { class: className, division, examType, subject, academicYear, term } = req.query;

  if (!className || !division) {
    return res.status(400).json({ message: 'Class and Division are required' });
  }

  let query = { class: className, division };
  if (examType) query.examType = examType;
  if (subject) query.subject = subject;
  if (academicYear) query.academicYear = academicYear;
  if (term) query.term = term;

  const grades = await Grade.find(query)
    .populate('student', 'name studentID')
    .sort({ marks: -1 });

  const meritList = grades.map((grade, index) => ({
    rank: index + 1,
    student: grade.student,
    marks: grade.marks,
    maxMarks: grade.maxMarks,
    percentage: ((grade.marks / grade.maxMarks) * 100).toFixed(2),
    subject: grade.subject,
    examType: grade.examType
  }));

  await logAudit(req.user._id, req.user.name, req.user.role, 'VIEW_MERIT_BY_STREAM', 'reports', {
    class: className,
    division
  });

  res.json({
    stream: `${className} - ${division}`,
    totalStudents: grades.length,
    meritList,
    highest: meritList[0] || null,
    lowest: meritList[meritList.length - 1] || null
  });
});

// Generate comprehensive exam report
const generateExamReport = asyncHandler(async (req, res) => {
  const { examType, examName, academicYear, term } = req.query;

  let query = {};
  if (examType) query.examType = examType;
  if (examName) query.examName = examName;
  if (academicYear) query.academicYear = academicYear;
  if (term) query.term = term;

  const grades = await Grade.find(query)
    .populate('student', 'name studentID class division')
    .populate('enteredBy', 'name');

  const report = {
    summary: {
      totalStudents: 0,
      totalExams: 0,
      overallAverage: 0
    },
    byLevel: {},
    byStream: {},
    bySubject: {},
    topPerformers: [],
    weakPerformers: []
  };

  const studentTotalMarks = {};
  const studentMaxMarks = {};

  grades.forEach(grade => {
    const level = grade.class;
    const stream = `${grade.class}-${grade.division}`;
    const percentage = (grade.marks / grade.maxMarks) * 100;

    // Track student totals
    if (!studentTotalMarks[grade.student._id]) {
      studentTotalMarks[grade.student._id] = {
        name: grade.student.name,
        studentID: grade.student.studentID,
        total: 0,
        maxMarks: 0,
        percentage: 0
      };
      studentMaxMarks[grade.student._id] = 0;
    }
    studentTotalMarks[grade.student._id].total += grade.marks;
    studentMaxMarks[grade.student._id] += grade.maxMarks;

    // By Level
    if (!report.byLevel[level]) {
      report.byLevel[level] = { count: 0, average: 0, totalMarks: 0 };
    }
    report.byLevel[level].count += 1;
    report.byLevel[level].totalMarks += percentage;

    // By Stream
    if (!report.byStream[stream]) {
      report.byStream[stream] = { count: 0, average: 0, totalMarks: 0 };
    }
    report.byStream[stream].count += 1;
    report.byStream[stream].totalMarks += percentage;

    // By Subject
    if (!report.bySubject[grade.subject]) {
      report.bySubject[grade.subject] = { count: 0, average: 0, highest: null, lowest: null, totalPercentage: 0 };
    }
    report.bySubject[grade.subject].count += 1;
    report.bySubject[grade.subject].totalPercentage += percentage;
    if (!report.bySubject[grade.subject].highest || percentage > report.bySubject[grade.subject].highest.percentage) {
      report.bySubject[grade.subject].highest = {
        student: grade.student,
        percentage,
        marks: grade.marks
      };
    }
    if (!report.bySubject[grade.subject].lowest || percentage < report.bySubject[grade.subject].lowest.percentage) {
      report.bySubject[grade.subject].lowest = {
        student: grade.student,
        percentage,
        marks: grade.marks
      };
    }

    report.summary.totalExams += 1;
  });

  // Calculate averages
  Object.keys(report.byLevel).forEach(level => {
    report.byLevel[level].average = (report.byLevel[level].totalMarks / report.byLevel[level].count).toFixed(2);
  });

  Object.keys(report.byStream).forEach(stream => {
    report.byStream[stream].average = (report.byStream[stream].totalMarks / report.byStream[stream].count).toFixed(2);
  });

  Object.keys(report.bySubject).forEach(subject => {
    report.bySubject[subject].average = (report.bySubject[subject].totalPercentage / report.bySubject[subject].count).toFixed(2);
  });

  // Calculate student percentages
  Object.keys(studentTotalMarks).forEach(studentId => {
    studentTotalMarks[studentId].percentage = (
      studentTotalMarks[studentId].total / studentMaxMarks[studentId] * 100
    ).toFixed(2);
  });

  // Top and weak performers
  const studentMarksArray = Object.values(studentTotalMarks).sort((a, b) => b.percentage - a.percentage);
  report.topPerformers = studentMarksArray.slice(0, 5).map(s => ({
    name: s.name,
    studentID: s.studentID,
    percentage: s.percentage
  }));
  report.weakPerformers = studentMarksArray.slice(-5).map(s => ({
    name: s.name,
    studentID: s.studentID,
    percentage: s.percentage
  }));

  report.summary.totalStudents = Object.keys(studentTotalMarks).length;
  report.summary.overallAverage = (
    Object.values(studentTotalMarks).reduce((sum, s) => sum + parseFloat(s.percentage), 0) / 
    report.summary.totalStudents
  ).toFixed(2);

  await logAudit(req.user._id, req.user.name, req.user.role, 'GENERATE_EXAM_REPORT', 'reports', {
    examType,
    academicYear,
    term
  });

  res.json(report);
});

module.exports = {
  getMeritReport,
  getMeritByLevel,
  getMeritByStream,
  generateExamReport
};