const asyncHandler = require('express-async-handler')
const mongoose = require('mongoose')
const FeesRemarks = require('../models/feesRemarks')
const Student = require('../models/studentModel')
const { logAudit } = require('../middleware/authMiddleware')

module.exports.getFeesDetails = asyncHandler(async (req, res) => {
    try {
        const feesDetails = await FeesRemarks.find({ isDeleted: { $ne: true } }).populate('student')
        res.status(200).json(feesDetails)      
    } catch (error) {
        res.status(500).json({message: error.message})
    } 
})

module.exports.addFeesRemark = asyncHandler(async (req, res) => {
    const { studentID, feeType, amount, paymentDate, paymentStatus } = req.body;

    if (!studentID || !feeType || !amount || !paymentDate || !paymentStatus) {
        res.status(400).json({message: "Please fill all the required fields."})
        return
    }

    const student = await Student.findOne({ studentID });
    
    if (!student) {
        res.status(404).json({ message: "Student not found with this ID!" })
        return
    }

    try {
        const status = req.user.role === 'Accountant' ? 'pending' : 'approved';
        
        const newFeesRemark = await FeesRemarks.create({ 
            ...req.body, 
            student: student._id,
            status,
            createdBy: req.user._id
        });

        student.feesHistory.push(newFeesRemark._id);
        await student.save();
        
        const populatedFeesRemark = await FeesRemarks.findById(newFeesRemark._id)
            .populate('student')
            .populate('createdBy', 'name');

        await logAudit(req.user._id, req.user.name, req.user.role, 'ADD_FEE_REMARK', 'fees', {
            studentID,
            feeType,
            amount
        });

        res.status(201).json(populatedFeesRemark);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

module.exports.updateFeeRemark = asyncHandler(async (req, res) => {
    const { studentID, feeType, amount, paymentDate, paymentStatus } = req.body;
  
    if ( !studentID || !feeType || !amount || !paymentDate || !paymentStatus) {
        return res.status(400).json({message: "Please fill all the required fields."})
    }
  
    try {
        const feeRemark = await FeesRemarks.findById(req.params.id);
        
        // Accountants can only update their own pending records
        if (req.user.role === 'Accountant') {
            if (feeRemark.status !== 'pending') {
                return res.status(403).json({ message: 'Cannot update approved records' });
            }
        }

        const updatedFeeRemark = await FeesRemarks.findOneAndUpdate({ _id: req.params.id }, { ...req.body }, { new: true })
        const populatedFeesRemark = await FeesRemarks.findById(updatedFeeRemark._id).populate('student');

        await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_FEE_REMARK', 'fees', {
            feeRemarkId: req.params.id,
            changes: req.body
        });
        
        return res.status(201).json(populatedFeesRemark);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// Admin/Director approve fee records (Accountants submit for approval)
module.exports.approveFeeRemark = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    try {
        const feeRemark = await FeesRemarks.findById(id);
        
        if (!feeRemark) {
            return res.status(404).json({ message: 'Fee remark not found' });
        }

        feeRemark.status = 'approved';
        feeRemark.approvedBy = req.user._id;
        feeRemark.approvedAt = new Date();
        await feeRemark.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'APPROVE_FEE_REMARK', 'fees', {
            feeRemarkId: id
        });

        res.json(feeRemark);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin delete (soft delete with restore)
module.exports.deleteFeeRemark = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Fees history not found!'})
    }

    try {
        const feeRemark = await FeesRemarks.findById(id);
        
        // Soft delete - can be restored
        feeRemark.isDeleted = true;
        feeRemark.deletedAt = new Date();
        feeRemark.deletedBy = req.user._id;
        await feeRemark.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_FEE_REMARK', 'fees', {
            feeRemarkId: id
        });

        res.json({ message: 'Fees history archived successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});

// Admin restore fee records
module.exports.restoreFeeRemark = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({error: 'Fees history not found!'})
    }

    try {
        const feeRemark = await FeesRemarks.findById(id);
        
        feeRemark.isDeleted = false;
        feeRemark.deletedAt = null;
        feeRemark.deletedBy = null;
        await feeRemark.save();

        await logAudit(req.user._id, req.user.name, req.user.role, 'RESTORE_FEE_REMARK', 'fees', {
            feeRemarkId: id
        });

        res.json({ message: 'Fees history restored successfully' });
    } catch(err){
        res.status(400).json({ error: err.message})
    }
});