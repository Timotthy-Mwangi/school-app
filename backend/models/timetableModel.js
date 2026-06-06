const mongoose = require('mongoose')

const timetableSchema = mongoose.Schema({
    level: { type: String, required: true }, // e.g., Grade 1, Form 2
    stream: { type: String }, // optional, e.g., A, B, Science
    dayOfWeek: { 
        type: String, 
        required: true,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    startTime: { type: String, required: true }, // HH:mm format
    endTime: { type: String, required: true }, // HH:mm format
    subject: { type: String, required: true },
    // Optional: teacher assigned
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true })

module.exports = mongoose.model('Timetable', timetableSchema)
