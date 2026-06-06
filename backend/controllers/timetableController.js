const asyncHandler = require('express-async-handler')
const mongoose = require('mongoose')
const Timetable = require('../models/timetableModel')
const { logAudit } = require('../middleware/authMiddleware')

// Helper to check if user is allowed to manage timetable
const isTimetableManager = (role) => {
    return ['Admin', 'Director/Principle', 'Secretary'].includes(role);
};

module.exports.getTimetable = asyncHandler(async (req, res) => {
    try {
        const timetableEntries = await Timetable.find({ isDeleted: { $ne: true } })
            .populate('teacher', 'name')
            .sort({ level: 1, dayOfWeek: 1, startTime: 1 })
        res.status(200).json(timetableEntries)      
    } catch (error) {
        res.status(500).json({message: error.message})
    } 
})

module.exports.addTimetableEntry = asyncHandler(async (req, res) => {
    if (!isTimetableManager(req.user.role)) {
        return res.status(403).json({ message: 'Not authorized to add timetable entries' });
    }

    const { level, stream, dayOfWeek, startTime, endTime, subject, teacher } = req.body;

    if (!level || !dayOfWeek || !startTime || !endTime || !subject) {
        res.status(400).json({message: "Please fill all the required fields."})
        return
    }

    // Validate time format HH:mm
    const timePattern = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
        return res.status(400).json({message: 'Time must be in HH:mm format'});
    }

    // Validate startTime < endTime
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    if (startH > endH || (startH === endH && startM >= endM)) {
        return res.status(400).json({message: 'Start time must be before end time'});
    }

    try {
        const newEntry = await Timetable.create({ 
            ...req.body, 
        });

        const populatedEntry = await Timetable.findById(newEntry._id)
            .populate('teacher', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'ADD_TIMETABLE_ENTRY', 'timetable', {
            level,
            stream,
            dayOfWeek,
            subject
        });

        res.status(201).json(populatedEntry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

module.exports.updateTimetableEntry = asyncHandler(async (req, res) => {
    if (!isTimetableManager(req.user.role)) {
        return res.status(403).json({ message: 'Not authorized to update timetable entries' });
    }

    const { level, stream, dayOfWeek, startTime, endTime, subject, teacher } = req.body;
  
    if ( !level || !dayOfWeek || !startTime || !endTime || !subject) {
        return res.status(400).json({message: "Please fill all the required fields."})
    }

    // Validate time format HH:mm
    const timePattern = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
        return res.status(400).json({message: 'Time must be in HH:mm format'});
    }

    // Validate startTime < endTime
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    if (startH > endH || (startH === endH && startM >= endM)) {
        return res.status(400).json({message: 'Start time must be before end time'});
    }

    try {
        const entry = await Timetable.findById(req.params.id);
        
        if (!entry) {
            return res.status(404).json({ message: 'Timetable entry not found' });
        }

        const updatedEntry = await Timetable.findOneAndUpdate({ _id: req.params.id }, { ...req.body }, { new: true })
        const populatedEntry = await Timetable.findById(updatedEntry._id).populate('teacher', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_TIMETABLE_ENTRY', 'timetable', {
            timetableId: req.params.id,
            changes: req.body
        });
        
        return res.status(201).json(populatedEntry);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// Admin delete (soft delete)
module.exports.deleteTimetableEntry = asyncHandler(async (req, res) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Only Admin can delete timetable entries' });
    }

    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Timetable entry not found!'})
    }

    try {
        const entry = await Timetable.findById(id);
        
        // Soft delete
        entry.isDeleted = true;
        entry.deletedAt = new Date();
        entry.deletedBy = req.user._id;
        await entry.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_TIMETABLE_ENTRY', 'timetable', {
            timetableId: id
        });

        res.json({ message: 'Timetable entry archived successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});

// Admin restore timetable entry
module.exports.restoreTimetableEntry = asyncHandler(async (req, res) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Only Admin can restore timetable entries' });
    }

    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Timetable entry not found!'})
    }

    try {
        const entry = await Timetable.findById(id);
        
        entry.isDeleted = false;
        entry.deletedAt = null;
        entry.deletedBy = null;
        await entry.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'RESTORE_TIMETABLE_ENTRY', 'timetable', {
            timetableId: id
        });

        res.json({ message: 'Timetable entry restored successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});
