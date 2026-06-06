const asyncHandler = require('express-async-handler')
const mongoose = require('mongoose')
const Inventory = require('../models/inventoryModel')
const { logAudit } = require('../middleware/authMiddleware')

module.exports.getInventory = asyncHandler(async (req, res) => {
    try {
        const inventoryItems = await Inventory.find({ isDeleted: { $ne: true } }).populate('requestedBy', 'name')
        res.status(200).json(inventoryItems)      
    } catch (error) {
        res.status(500).json({message: error.message})
    } 
})

module.exports.addInventory = asyncHandler(async (req, res) => {
    const { itemName, description, quantity, unit, category } = req.body;

    if (!itemName || !quantity || !unit) {
        res.status(400).json({message: "Please fill all the required fields."})
        return
    }

    try {
        const newInventory = await Inventory.create({ 
            ...req.body, 
            status: 'pending',
            requestedBy: req.user._id
        });

        const populatedInventory = await Inventory.findById(newInventory._id)
            .populate('requestedBy', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'ADD_INVENTORY', 'inventory', {
            itemName,
            quantity,
            unit
        });

        res.status(201).json(populatedInventory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

module.exports.updateInventory = asyncHandler(async (req, res) => {
    const { itemName, description, quantity, unit, category } = req.body;
  
    if ( !itemName || !quantity || !unit) {
        return res.status(400).json({message: "Please fill all the required fields."})
    }
  
    try {
        const inventoryItem = await Inventory.findById(req.params.id);
        
        // Accountants can only update their own pending records
        if (req.user.role === 'Accountant') {
            if (inventoryItem.status !== 'pending') {
                return res.status(403).json({ message: 'Cannot update approved/rejected records' });
            }
            // Also ensure they own it
            if (inventoryItem.requestedBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized to update this item' });
            }
        }

        const updatedInventory = await Inventory.findOneAndUpdate({ _id: req.params.id }, { ...req.body }, { new: true })
        const populatedInventory = await Inventory.findById(updatedInventory._id).populate('requestedBy', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_INVENTORY', 'inventory', {
            inventoryId: req.params.id,
            changes: req.body
        });
        
        return res.status(201).json(populatedInventory);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// Admin/Director approve inventory items
module.exports.approveInventory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    try {
        const inventoryItem = await Inventory.findById(id);
        
        if (!inventoryItem) {
            return res.status(404).json({ message: 'Inventory item not found' });
        }

        inventoryItem.status = 'approved';
        inventoryItem.approvedBy = req.user._id;
        inventoryItem.approvedAt = new Date();
        await inventoryItem.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'APPROVE_INVENTORY', 'inventory', {
            inventoryId: id
        });

        res.json(inventoryItem);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin/Director reject inventory items
module.exports.rejectInventory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    try {
        const inventoryItem = await Inventory.findById(id);
        
        if (!inventoryItem) {
            return res.status(404).json({ message: 'Inventory item not found' });
        }

        inventoryItem.status = 'rejected';
        inventoryItem.approvedBy = req.user._id;
        inventoryItem.approvedAt = new Date();
        await inventoryItem.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'REJECT_INVENTORY', 'inventory', {
            inventoryId: id
        });

        res.json(inventoryItem);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin delete (soft delete)
module.exports.deleteInventory = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Inventory item not found!'})
    }

    try {
        const inventoryItem = await Inventory.findById(id);
        
        // Soft delete
        inventoryItem.isDeleted = true;
        inventoryItem.deletedAt = new Date();
        inventoryItem.deletedBy = req.user._id;
        await inventoryItem.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_INVENTORY', 'inventory', {
            inventoryId: id
        });

        res.json({ message: 'Inventory item archived successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});

// Admin restore inventory items
module.exports.restoreInventory = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Inventory item not found!'})
    }

    try {
        const inventoryItem = await Inventory.findById(id);
        
        inventoryItem.isDeleted = false;
        inventoryItem.deletedAt = null;
        inventoryItem.deletedBy = null;
        await inventoryItem.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'RESTORE_INVENTORY', 'inventory', {
            inventoryId: id
        });

        res.json({ message: 'Inventory item restored successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});
