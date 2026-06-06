const asyncHandler = require('express-async-handler')
const mongoose = require('mongoose')
const Event = require('../models/eventsModel')
const { logAudit } = require('../middleware/authMiddleware')

// Helper to check if user is allowed to manage events
const isEventManager = (role) => {
    return ['Admin', 'Director/Principle', 'Secretary'].includes(role);
};

module.exports.getEvents = asyncHandler(async (req, res) => {
    try {
        const events = await Event.find({ isDeleted: { $ne: true } }).populate('createdBy', 'name').populate('updatedBy', 'name')
        res.status(200).json(events)      
    } catch (error) {
        res.status(500).json({message: error.message})
    } 
})

module.exports.addEvent = asyncHandler(async (req, res) => {
    if (!isEventManager(req.user.role)) {
        return res.status(403).json({ message: 'Not authorized to add events' });
    }

    const { title, description, eventDate, location, organizer } = req.body;

    if (!title || !eventDate) {
        res.status(400).json({message: "Please fill all the required fields."})
        return
    }

    try {
        const newEvent = await Event.create({ 
            ...req.body, 
            createdBy: req.user._id
        });

        const populatedEvent = await Event.findById(newEvent._id)
            .populate('createdBy', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'ADD_EVENT', 'events', {
            title,
            eventDate
        });

        res.status(201).json(populatedEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

module.exports.updateEvent = asyncHandler(async (req, res) => {
    if (!isEventManager(req.user.role)) {
        return res.status(403).json({ message: 'Not authorized to update events' });
    }

    const { title, description, eventDate, location, organizer } = req.body;
  
    if ( !title || !eventDate) {
        return res.status(400).json({message: "Please fill all the required fields."})
    }
  
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const updatedEvent = await Event.findOneAndUpdate({ _id: req.params.id }, { ...req.body, updatedBy: req.user._id }, { new: true })
        const populatedEvent = await Event.findById(updatedEvent._id).populate('createdBy', 'name').populate('updatedBy', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_EVENT', 'events', {
            eventId: req.params.id,
            changes: req.body
        });
        
        return res.status(201).json(populatedEvent);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// Cancel event (change status to cancelled)
module.exports.cancelEvent = asyncHandler(async (req, res) => {
    if (!isEventManager(req.user.role)) {
        return res.status(403).json({ message: 'Not authorized to cancel events' });
    }

    const { id } = req.params;
    
    try {
        const event = await Event.findById(id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({ message: 'Event already cancelled' });
        }

        event.status = 'cancelled';
        event.updatedBy = req.user._id;
        await event.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'CANCEL_EVENT', 'events', {
            eventId: id
        });

        res.json(event);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin delete (soft delete)
module.exports.deleteEvent = asyncHandler(async (req, res) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Only Admin can delete events' });
    }

    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Event not found!'})
    }

    try {
        const event = await Event.findById(id);
        
        // Soft delete
        event.isDeleted = true;
        event.deletedAt = new Date();
        event.deletedBy = req.user._id;
        await event.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_EVENT', 'events', {
            eventId: id
        });

        res.json({ message: 'Event archived successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});

// Admin restore event
module.exports.restoreEvent = asyncHandler(async (req, res) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Only Admin can restore events' });
    }

    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Event not found!'})
    }

    try {
        const event = await Event.findById(id);
        
        event.isDeleted = false;
        event.deletedAt = null;
        event.deletedBy = null;
        await event.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'RESTORE_EVENT', 'events', {
            eventId: id
        });

        res.json({ message: 'Event restored successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});
