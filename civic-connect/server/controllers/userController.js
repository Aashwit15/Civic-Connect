import User from '../models/User.js';
import Complaint from '../models/Complaint.js';

const safeUser = (user) => ({
  _id: user._id, name: user.name, email: user.email, role: user.role,
  department: user.department, phone: user.phone, city: user.city,
  isActive: user.isActive, createdAt: user.createdAt,
});

export const getUsers = async (_req, res) => {
  try {
    const users = await User.find().select('name email role department phone city isActive createdAt').sort({ createdAt: -1 }).limit(500);
    res.json(users);
  } catch { res.status(500).json({ message: 'Could not retrieve users.' }); }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, password, department, phone } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters and contain a letter and a number.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'Email already exists.' });
    const user = await User.create({
      name: name.trim(), email: normalizedEmail, password, role: 'officer',
      department: String(department || 'Roads & Infrastructure').trim(),
      phone: String(phone || '').trim(), city: 'Patiala',
    });
    res.status(201).json(safeUser(user));
  } catch (error) { res.status(400).json({ message: error.message || 'Could not create officer.' }); }
};

export const updateUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user._id.toString() === req.user._id.toString()) return res.status(400).json({ message: 'You cannot modify your own administrator account here.' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Administrator accounts cannot be modified from this screen.' });
    if (req.body.isActive !== undefined) { if (typeof req.body.isActive !== 'boolean') return res.status(400).json({ message: 'isActive must be true or false.' }); user.isActive = req.body.isActive; }
    if (req.body.department !== undefined && user.role === 'officer') user.department = String(req.body.department).trim().slice(0, 100);
    await user.save();
    res.json({ message: 'User updated successfully.', user: safeUser(user) });
  } catch (error) { res.status(400).json({ message: error.message || 'User update failed.' }); }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user._id.toString() === req.user._id.toString()) return res.status(400).json({ message: 'You cannot delete your own account.' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Administrator accounts cannot be deleted from this screen.' });
    if (user.role === 'officer') {
      const assigned = await Complaint.countDocuments({ assignedOfficer: user._id });
      if (assigned > 0) return res.status(409).json({ message: 'This officer has assigned complaints. Reassign them or deactivate the account instead.' });
    }
    if (user.role === 'citizen') {
      const owned = await Complaint.countDocuments({ citizen: user._id });
      if (owned > 0) return res.status(409).json({ message: 'This citizen has complaint history. Deactivate the account instead of deleting it.' });
    }
    await user.deleteOne();
    res.json({ message: 'User deleted successfully.' });
  } catch { res.status(500).json({ message: 'User could not be deleted.' }); }
};
