import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const publicUser = (user) => ({
  _id: user._id, name: user.name, email: user.email, role: user.role,
  department: user.department, phone: user.phone, city: user.city, isActive: user.isActive,
});

const setAuthCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    if (name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters and contain a letter and a number.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Public registration always creates a citizen. Never trust a client-supplied role.
    const user = await User.create({
      name: name.trim(), email: normalizedEmail, password,
      role: 'citizen', phone: String(phone || '').trim(), city: 'Patiala',
    });
    setAuthCookie(res, user._id);
    return res.status(201).json(publicUser(user));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    return res.status(400).json({ message: error.message || 'Registration failed.' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account deactivated. Contact an administrator.' });
    setAuthCookie(res, user._id);
    return res.json(publicUser(user));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to log in right now.' });
  }
};

export const logoutUser = (_req, res) => {
  res.clearCookie('jwt', {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/',
  });
  res.json({ message: 'Logged out successfully.' });
};

export const getUserProfile = (req, res) => res.json(req.user);

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (name.length < 2 || name.length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
      user.name = name;
    }
    if (req.body.phone !== undefined) user.phone = String(req.body.phone).trim().slice(0, 25);
    if (req.body.city !== undefined) user.city = String(req.body.city).trim().slice(0, 80);
    if (req.body.password) {
      if (req.body.password.length < 8 || !/[A-Za-z]/.test(req.body.password) || !/[0-9]/.test(req.body.password)) {
        return res.status(400).json({ message: 'New password must be at least 8 characters and contain a letter and a number.' });
      }
      user.password = req.body.password;
    }
    await user.save();
    res.json(publicUser(user));
  } catch (error) {
    res.status(400).json({ message: error.message || 'Profile update failed.' });
  }
};
