const mongoose = require('mongoose')

const feesRemarksSchema = mongoose.Schema({
    studentID: { type: String, required: true },
    feeType: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentDate: { type: Date, required: true },
    paymentStatus: { 
        type: String, 
        required: true,
        enum: ['Paid', 'Pending', 'Overdue']
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'approved'
    },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true })


module.exports = mongoose.model('FeesRemarks', feesRemarksSchema)