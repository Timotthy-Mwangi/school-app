const mongoose = require('mongoose')

const expensesSchema = mongoose.Schema({
    expenseTitle: { type: String, required: true },
    description: { type: String },
    amount: { type: Number, required: true },
    expenseDate: { type: Date, required: true },
    category: { type: String }, // e.g., utilities, maintenance, salaries
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true })

module.exports = mongoose.model('Expense', expensesSchema)
