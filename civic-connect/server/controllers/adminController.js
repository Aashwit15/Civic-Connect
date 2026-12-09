import Complaint from '../models/Complaint.js';
import User from '../models/User.js';

export const getAllComplaints = async (_req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('citizen', 'name email phone')
      .populate('assignedOfficer', 'name department email phone')
      .populate('statusHistory.updatedBy', 'name role')
      .sort({ createdAt: -1 }).limit(200);
    res.json(complaints);
  } catch { res.status(500).json({ message: 'Could not retrieve complaints.' }); }
};

export const assignOfficer = async (req, res) => {
  try {
    const { officerId } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

    if (['Resolved', 'Rejected'].includes(complaint.status) && officerId) return res.status(400).json({ message: 'Resolved or rejected complaints cannot be reassigned.' });

    if (!officerId) {
      complaint.assignedOfficer = null;
      if (complaint.status === 'In Progress') {
        complaint.status = 'Pending';
        complaint.progress = 0;
        complaint.statusHistory.push({ status: 'Pending', updatedBy: req.user._id, remark: 'Assignment removed by administrator' });
      }
    } else {
      const officer = await User.findOne({ _id: officerId, role: 'officer', isActive: true });
      if (!officer) return res.status(400).json({ message: 'Select an active officer account.' });
      complaint.assignedOfficer = officer._id;
      complaint.statusHistory.push({ status: complaint.status, updatedBy: req.user._id, remark: `Assigned to ${officer.name}` });
    }

    await complaint.save();
    const updated = await Complaint.findById(complaint._id)
      .populate('citizen', 'name email phone')
      .populate('assignedOfficer', 'name department email');
    res.json(updated);
  } catch (error) { res.status(400).json({ message: error.message || 'Assignment failed.' }); }
};

export const getAnalytics = async (_req, res) => {
  try {
    const [total, pending, inProgress, resolved, rejected, categoryCounts, officers, feedbackAgg, resolvedRecords, monthly] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Pending' }),
      Complaint.countDocuments({ status: 'In Progress' }),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({ status: 'Rejected' }),
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      User.find({ role: 'officer' }).select('name department email phone isActive'),
      Complaint.aggregate([{ $match: { 'feedback.rating': { $gte: 1, $lte: 5 } } }, { $group: { _id: null, average: { $avg: '$feedback.rating' }, count: { $sum: 1 } } }]),
      Complaint.find({ status: 'Resolved', resolvedAt: { $ne: null } }).select('createdAt resolvedAt'),
      Complaint.aggregate([
        { $match: { createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1) } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const officerWorkloads = await Promise.all(officers.map(async (officer) => {
      const [assigned, pendingCount, resolvedCount] = await Promise.all([
        Complaint.countDocuments({ assignedOfficer: officer._id }),
        Complaint.countDocuments({ assignedOfficer: officer._id, status: { $in: ['Pending', 'In Progress'] } }),
        Complaint.countDocuments({ assignedOfficer: officer._id, status: 'Resolved' }),
      ]);
      return { id: officer._id, name: officer.name, department: officer.department, email: officer.email, phone: officer.phone, isActive: officer.isActive, assigned, pending: pendingCount, resolved: resolvedCount };
    }));

    const averageResolutionHours = resolvedRecords.length
      ? Math.round(resolvedRecords.reduce((sum, item) => sum + (item.resolvedAt - item.createdAt) / 3600000, 0) / resolvedRecords.length)
      : 0;
    const avgRating = feedbackAgg[0]?.average || 0;
    const serviceLevel = total ? Math.round((resolved / total) * 1000) / 10 : 0;

    res.json({
      summary: { total, pending, inProgress, resolved, rejected, serviceLevel, averageResolutionHours, feedbackRating: Math.round(avgRating * 10) / 10, feedbackCount: feedbackAgg[0]?.count || 0 },
      categoryBreakdown: categoryCounts.map((item) => ({ category: item._id, count: item.count, percentage: total ? Math.round(item.count / total * 100) : 0 })),
      officerWorkloads,
      monthlyTrend: monthly.map((item) => ({ year: item._id.year, month: item._id.month, count: item.count })),
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Could not calculate analytics.' });
  }
};

export const getOfficersList = async (_req, res) => {
  try {
    const officers = await User.find({ role: 'officer', isActive: true }).select('name department email phone').sort({ name: 1 });
    res.json(officers);
  } catch { res.status(500).json({ message: 'Could not retrieve officers.' }); }
};
