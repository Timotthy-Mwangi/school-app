const mongoose = require('mongoose');

const libraryTransactionSchema = new mongoose.Schema({
  book: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Book', 
    required: true 
  },
  student: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  issuedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  issueDate: { type: Date, required: true, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date },
  status: { 
    type: String, 
    enum: ['issued', 'returned', 'overdue', 'lost'],
    default: 'issued'
  },
  fine: { type: Number, default: 0 },
  finePaid: { type: Boolean, default: false },
  academicYear: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('LibraryTransaction', libraryTransactionSchema);