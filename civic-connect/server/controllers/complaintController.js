import Complaint from '../models/Complaint.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../uploads');
const removeFiles = (files = []) => files.forEach((file) => {
  try { fs.unlinkSync(path.join(uploadsDir, path.basename(file.filename))); } catch { /* best effort */ }
});

const validLocation = ({ latitude, longitude, address }) => {
  if (latitude === undefined || latitude === null || latitude === '' || longitude === undefined || longitude === null || longitude === '') return null;
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) return null;
  if (typeof address !== 'string' || address.trim().length < 3 || address.trim().length > 300) return null;
  return { latitude: lat, longitude: lng, address: address.trim() };
};

export const createComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const location = validLocation(req.body);
    if (!title?.trim() || title.trim().length < 5 || title.trim().length > 120) {
      removeFiles(req.files); return res.status(400).json({ message: 'Title must be between 5 and 120 characters.' });
    }
    if (!description?.trim() || description.trim().length < 10 || description.trim().length > 3000) {
      removeFiles(req.files); return res.status(400).json({ message: 'Description must be between 10 and 3000 characters.' });
    }
    if (!location) {
      removeFiles(req.files); return res.status(400).json({ message: 'Provide a valid address, latitude and longitude using the map.' });
    }
    const images = (req.files || []).map((f) => `/uploads/${f.filename}`);
    const complaint = await Complaint.create({
      title: title.trim(), description: description.trim(), category: category || 'Roads',
      location, images, citizen: req.user._id, status: 'Pending', progress: 0,
      statusHistory: [{ status: 'Pending', updatedBy: req.user._id, remark: 'Complaint submitted' }],
    });
    const populated = await Complaint.findById(complaint._id).populate('citizen', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    removeFiles(req.files);
    res.status(400).json({ message: error.message || 'Could not create complaint.' });
  }
};

export const getCitizenComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ citizen: req.user._id })
      .populate('assignedOfficer', 'name department email phone')
      .populate('statusHistory.updatedBy', 'name role')
      .sort({ createdAt: -1 }).limit(100);
    res.json(complaints);
  } catch (error) { res.status(500).json({ message: 'Could not load complaints.' }); }
};

export const updateCitizenComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) { removeFiles(req.files); return res.status(404).json({ message: 'Complaint not found.' }); }
    if (complaint.citizen.toString() !== req.user._id.toString()) {
      removeFiles(req.files); return res.status(403).json({ message: 'You can only edit your own complaints.' });
    }
    if (complaint.status !== 'Pending') {
      removeFiles(req.files); return res.status(400).json({ message: 'A complaint can only be edited while Pending.' });
    }
    const { title, description, category } = req.body;
    if (title !== undefined) {
      if (title.trim().length < 5 || title.trim().length > 120) { removeFiles(req.files); return res.status(400).json({ message: 'Title must be between 5 and 120 characters.' }); }
      complaint.title = title.trim();
    }
    if (description !== undefined) {
      if (description.trim().length < 10 || description.trim().length > 3000) { removeFiles(req.files); return res.status(400).json({ message: 'Description must be between 10 and 3000 characters.' }); }
      complaint.description = description.trim();
    }
    if (category) complaint.category = category;
    if (req.body.address !== undefined || req.body.latitude !== undefined || req.body.longitude !== undefined) {
      const location = validLocation({ ...complaint.location.toObject(), ...req.body });
      if (!location) { removeFiles(req.files); return res.status(400).json({ message: 'Provide a valid address and map coordinates.' }); }
      complaint.location = location;
    }
    if (req.files?.length) complaint.images.push(...req.files.map((f) => `/uploads/${f.filename}`));
    await complaint.save();
    res.json(complaint);
  } catch (error) { removeFiles(req.files); res.status(400).json({ message: error.message || 'Update failed.' }); }
};

export const getOfficerComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ assignedOfficer: req.user._id })
      .populate('citizen', 'name email phone')
      .populate('statusHistory.updatedBy', 'name role')
      .sort({ createdAt: -1 }).limit(100);
    res.json(complaints);
  } catch { res.status(500).json({ message: 'Could not load assigned complaints.' }); }
};

export const updateOfficerStatus = async (req, res) => {
  try {
    const { status, remark, progress } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) { removeFiles(req.files); return res.status(404).json({ message: 'Complaint not found.' }); }
    if (!complaint.assignedOfficer || complaint.assignedOfficer.toString() !== req.user._id.toString()) {
      removeFiles(req.files); return res.status(403).json({ message: 'You can only update complaints assigned to your account.' });
    }
    const allowedStatuses = ['In Progress', 'Resolved', 'Rejected'];
    if (status && !allowedStatuses.includes(status)) { removeFiles(req.files); return res.status(400).json({ message: 'Invalid complaint status.' }); }
    if (status === 'Resolved' && complaint.status !== 'In Progress') {
      removeFiles(req.files); return res.status(400).json({ message: 'Start work before resolving a complaint.' });
    }
    if (status === 'In Progress' && complaint.status !== 'Pending' && complaint.status !== 'In Progress') {
      removeFiles(req.files); return res.status(400).json({ message: 'This complaint cannot be moved to In Progress.' });
    }
    if (status === 'Rejected' && complaint.status !== 'Pending') {
      removeFiles(req.files); return res.status(400).json({ message: 'Only Pending complaints can be rejected.' });
    }
    if (progress !== undefined && progress !== '') {
      const value = Number(progress);
      if (!Number.isInteger(value) || value < 0 || value > 100) { removeFiles(req.files); return res.status(400).json({ message: 'Progress must be a whole number between 0 and 100.' }); }
      complaint.progress = value;
    }
    if (status) {
      complaint.status = status;
      if (status === 'Resolved') { complaint.progress = 100; complaint.resolvedAt = new Date(); }
      if (status === 'In Progress') complaint.progress = Math.max(complaint.progress, 10);
      if (status === 'Rejected') complaint.progress = 0;
      complaint.statusHistory.push({ status, updatedBy: req.user._id, remark: String(remark || '').trim() });
    }
    if (req.files?.length) complaint.proofOfWork.push(...req.files.map((f) => `/uploads/${f.filename}`));
    if (remark?.trim()) complaint.remarks.push({
      text: String(remark).trim().slice(0, 1000), author: req.user._id,
      authorName: req.user.name, authorRole: 'officer',
    });
    await complaint.save();
    const updated = await Complaint.findById(complaint._id)
      .populate('citizen', 'name email phone').populate('assignedOfficer', 'name department')
      .populate('statusHistory.updatedBy', 'name role');
    res.json(updated);
  } catch (error) { removeFiles(req.files); res.status(400).json({ message: error.message || 'Status update failed.' }); }
};

export const submitFeedback = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    if (complaint.citizen.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'You can only rate your own complaint.' });
    if (complaint.status !== 'Resolved') return res.status(400).json({ message: 'Feedback is available after resolution.' });
    if (complaint.feedback?.rating) return res.status(409).json({ message: 'Feedback has already been submitted.' });
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be from 1 to 5.' });
    complaint.feedback = { rating, comment: String(req.body.comment || '').trim().slice(0, 1000), submittedAt: new Date() };
    await complaint.save();
    res.json({ message: 'Thank you for your feedback.', feedback: complaint.feedback });
  } catch (error) { res.status(400).json({ message: error.message || 'Feedback could not be saved.' }); }
};

export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    if (req.user.role !== 'admin' && complaint.citizen.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this complaint.' });
    }
    if (req.user.role === 'citizen' && complaint.status !== 'Pending') {
      return res.status(400).json({ message: 'You can only delete Pending complaints.' });
    }
    await complaint.deleteOne();
    res.json({ message: 'Complaint deleted successfully.' });
  } catch { res.status(500).json({ message: 'Complaint could not be deleted.' }); }
};
