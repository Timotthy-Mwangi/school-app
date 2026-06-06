const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, unique: true, sparse: true },
  copies: { type: Number, required: true, default: 1 },
  availableCopies: { type: Number, required: true, default: 1 },
  category: { type: String },
  publisher: { type: String },
  publishedDate: { type: Date },
  shelfLocation: { type: String },
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'lost', 'damaged'],
    default: 'active'
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);