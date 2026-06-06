const asyncHandler = require('express-async-handler');
const Attendance = require('../models/attendanceModel');
const Student = require('../models/studentModel');
const { logAudit } = require('../middleware/authMiddleware');

// Teacher: Mark attendance for students
const markAttendance = asyncHandler(async (req, res) => {
  const { 
    studentId, 
    class: className, 
    division, 
    date, 
    status, 
    notes,
    academicYear,
    term 
  } = req.body;

  const teacher = req.user;

  const attendance = await Attendance.create({
    student: studentId,
    class: className,
    division,
    date: date || new Date(),
    status,
    notes,
    markedBy: teacher._id,
    academicYear,
    term
  });

  await logAudit(teacher._id, teacher.name, teacher.role, 'MARK_ATTENDANCE', 'attendance', {
    studentId,
    date,
    status
  });

  res.status(201).json(attendance);
});

// Get attendance by student ID
const getAttendanceByStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId);
  if (!student) {
    res.status(404).json({ message: 'Student not found' });
    return;
  }

  const attendance = await Attendance.find({ student: req.params.studentId })
    .populate('markedBy', 'name')
    .sort({ date: -1 });

  res.json(attendance);
});

// Get attendance by class and division
const getAttendanceByClass = asyncHandler(async (req, res) => {
  const { className, division } = req.params;

  const attendance = await Attendance.find({ class: className, division })
    .populate('student', 'name studentID')
    .populate('markedBy', 'name')
    .sort({ date: -1 });

  res.json(attendance);
});

// Get attendance by date
const getAttendanceByDate = asyncHandler(async (req, res) => {
  const { date } = req.params;
  const { class: className, division } = req.query;

  let query = { date: new Date(date) };
  if (className) query.class = className;
  if (division) query.division = division;

  const attendance = await Attendance.find(query)
    .populate('student', 'name studentID')
    .populate('markedBy', 'name');

  res.json(attendance);
});

// Update attendance
const updateAttendance = asyncHandler(async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);
  
  if (!attendance) {
    res.status(404).json({ message: 'Attendance record not found' });
    return;
  }

  const now = new Date();
  const editDeadline = new Date(attendance.date.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days after

  if (now > editDeadline) {
    res.status(403).json({ message: 'Edit period has expired' });
    return;
  }

  attendance.status = req.body.status || attendance.status;
  attendance.notes = req.body.notes || attendance.notes;

  const updatedAttendance = await attendance.save();

  await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_ATTENDANCE', 'attendance', {
    attendanceId: attendance._id,
    changes: req.body
  });

  res.json(updatedAttendance);
});

// Delete attendance (Admin only)
const deleteAttendance = asyncHandler(async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);
  
  if (!attendance) {
    res.status(404).json({ message: 'Attendance record not found' });
    return;
  }

  await attendance.deleteOne();

  await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_ATTENDANCE', 'attendance', {
    attendanceId: req.params.id
  });

  res.json({ message: 'Attendance record deleted' });
});

module.exports = {
  markAttendance,
  getAttendanceByStudent,
  getAttendanceByClass,
  getAttendanceByDate,
  updateAttendance,
  deleteAttendance
};