const asyncHandler = require('express-async-handler');
const Notice = require('../models/noticeModel');
const { logAudit } = require('../middleware/authMiddleware');

// Secretary/Admin: Create notice
const createNotice = asyncHandler(async (req, res) => {
  const { title, content, category, targetAudience, targetClasses, expiryDate } = req.body;

  const notice = await Notice.create({
    title,
    content,
    category,
    targetAudience,
    targetClasses,
    createdBy: req.user._id,
    status: req.user.role === 'Secretary' ? 'pending' : 'approved'
  });

  await logAudit(req.user._id, req.user.name, req.user.role, 'CREATE_NOTICE', 'notices', {
    noticeId: notice._id,
    title
  });

  res.status(201).json(notice);
});

// Get notices (based on role)
const getNotices = asyncHandler(async (req, res) => {
  const user = req.user;
  let query = { status: 'approved', isArchived: false };

  // Admins see all approved notices
  if (user.role === 'Admin') {
    query = { ...query, status: 'approved' };
  } else if (user.role === 'Director/Principle') {
    query = { ...query, status: { $in: ['approved', 'pending'] } };
  } else if (user.role === 'Secretary') {
    query = { ...query, createdBy: user._id };
  } else {
    // Teachers, Librarians, Accountant see notices targeted to them
    query = {
      ...query,
      $or: [
        { targetAudience: 'all' },
        { targetAudience: user.role.toLowerCase() },
        { targetClasses: { $in: user.classes || [] } }
      ]
    };
  }

  const notices = await Notice.find(query)
    .populate('createdBy', 'name')
    .populate('approvedBy', 'name')
    .sort({ createdAt: -1 });

  res.json(notices);
});

// Update notice
const updateNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);

  if (!notice) {
    res.status(404).json({ message: 'Notice not found' });
    return;
  }

  // Secretaries can only update their own draft notices
  if (req.user.role === 'Secretary') {
    if (notice.createdBy.toString() !== req.user._id.toString() || notice.status !== 'draft') {
      res.status(403).json({ message: 'Cannot update this notice' });
      return;
    }
  }

  const updated = await Notice.findByIdAndUpdate(
    req.params.id,
    { ...req.body },
    { new: true }
  );

  await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_NOTICE', 'notices', {
    noticeId: req.params.id,
    changes: req.body
  });

  res.json(updated);
});

// Approve notice (Admin/Director/Principle)
const approveNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);

  if (!notice) {
    res.status(404).json({ message: 'Notice not found' });
    return;
  }

  notice.status = 'approved';
  notice.approvedBy = req.user._id;
  notice.approvedAt = new Date();
  notice.postedAt = new Date();

  const updated = await notice.save();

  await logAudit(req.user._id, req.user.name, req.user.role, 'APPROVE_NOTICE', 'notices', {
    noticeId: req.params.id
  });

  res.json(updated);
});

// Archive notice
const archiveNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);

  if (!notice) {
    res.status(404).json({ message: 'Notice not found' });
    return;
  }

  notice.isArchived = true;
  const updated = await notice.save();

  await logAudit(req.user._id, req.user.name, req.user.role, 'ARCHIVE_NOTICE', 'notices', {
    noticeId: req.params.id
  });

  res.json(updated);
});

// Delete notice (soft delete)
const deleteNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);

  if (!notice) {
    res.status(404).json({ message: 'Notice not found' });
    return;
  }

  // Secretaries can only delete their own notices
  if (req.user.role === 'Secretary') {
    if (notice.createdBy.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'Cannot delete this notice' });
      return;
    }
  }

  notice.isArchived = true;
  notice.status = 'archived';
  await notice.save();

  await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_NOTICE', 'notices', {
    noticeId: req.params.id
  });

  res.json({ message: 'Notice archived successfully' });
});

module.exports = {
  createNotice,
  getNotices,
  updateNotice,
  deleteNotice,
  approveNotice,
  archiveNotice
};