const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  subject: { type: String, required: true },
  examType: { 
    type: String, 
    enum: ['term', 'quiz', 'assignment', 'midterm', 'final'],
    required: true 
  },
  examName: { type: String, required: true },
  marks: { type: Number, required: true },
  maxMarks: { type: Number, required: true },
  grade: { type: String },
  remarks: { type: String },
  enteredBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  class: { type: String, required: true },
  division: { type: String, required: true },
  academicYear: { type: String, required: true },
  term: { type: String, required: true }
}, { timestamps: true });

gradeSchema.index({ student: 1, subject: 1, examType: 1, academicYear: 1, term: 1 });

module.exports = mongoose.model('Grade', gradeSchema);