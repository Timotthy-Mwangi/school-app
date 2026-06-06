const asyncHandler = require('express-async-handler')
const mongoose = require('mongoose')
const Expense = require('../models/expensesModel')
const { logAudit } = require('../middleware/authMiddleware')

module.exports.getExpenses = asyncHandler(async (req, res) => {
    try {
        const expenses = await Expense.find({ isDeleted: { $ne: true } }).populate('requestedBy', 'name')
        res.status(200).json(expenses)      
    } catch (error) {
        res.status(500).json({message: error.message})
    } 
})

module.exports.addExpense = asyncHandler(async (req, res) => {
    const { expenseTitle, description, amount, expenseDate, category } = req.body;

    if (!expenseTitle || !amount || !expenseDate) {
        res.status(400).json({message: "Please fill all the required fields."})
        return
    }

    try {
        const newExpense = await Expense.create({ 
            ...req.body, 
            status: 'pending',
            requestedBy: req.user._id
        });

        const populatedExpense = await Expense.findById(newExpense._id)
            .populate('requestedBy', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'ADD_EXPENSE', 'expenses', {
            expenseTitle,
            amount,
            expenseDate
        });

        res.status(201).json(populatedExpense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

module.exports.updateExpense = asyncHandler(async (req, res) => {
    const { expenseTitle, description, amount, expenseDate, category } = req.body;
  
    if ( !expenseTitle || !amount || !expenseDate) {
        return res.status(400).json({message: "Please fill all the required fields."})
    }
  
    try {
        const expense = await Expense.findById(req.params.id);
        
        // Accountants can only update their own pending records
        if (req.user.role === 'Accountant') {
            if (expense.status !== 'pending') {
                return res.status(403).json({ message: 'Cannot update approved/rejected records' });
            }
            // Also ensure they own it
            if (expense.requestedBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized to update this expense' });
            }
        }

        const updatedExpense = await Expense.findOneAndUpdate({ _id: req.params.id }, { ...req.body }, { new: true })
        const populatedExpense = await Expense.findById(updatedExpense._id).populate('requestedBy', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_EXPENSE', 'expenses', {
            expenseId: req.params.id,
            changes: req.body
        });
        
        return res.status(201).json(populatedExpense);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// Admin/Director approve expense
module.exports.approveExpense = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    try {
        const expense = await Expense.findById(id);
        
        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        expense.status = 'approved';
        expense.approvedBy = req.user._id;
        expense.approvedAt = new Date();
        await expense.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'APPROVE_EXPENSE', 'expenses', {
            expenseId: id
        });

        res.json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin/Director reject expense
module.exports.rejectExpense = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    try {
        const expense = await Expense.findById(id);
        
        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        expense.status = 'rejected';
        expense.approvedBy = req.user._id;
        expense.approvedAt = new Date();
        await expense.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'REJECT_EXPENSE', 'expenses', {
            expenseId: id
        });

        res.json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin delete (soft delete)
module.exports.deleteExpense = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Expense not found!'})
    }

    try {
        const expense = await Expense.findById(id);
        
        // Soft delete
        expense.isDeleted = true;
        expense.deletedAt = new Date();
        expense.deletedBy = req.user._id;
        await expense.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_EXPENSE', 'expenses', {
            expenseId: id
        });

        res.json({ message: 'Expense archived successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});

// Admin restore expense
module.exports.restoreExpense = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Expense not found!'})
    }

    try {
        const expense = await Expense.findById(id);
        
        expense.isDeleted = false;
        expense.deletedAt = null;
        expense.deletedBy = null;
        await expense.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'RESTORE_EXPENSE', 'expenses', {
            expenseId: id
        });

        res.json({ message: 'Expense restored successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});
