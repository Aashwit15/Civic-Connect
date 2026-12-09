import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const token = req.cookies?.jwt;
  if (!token) return res.status(401).json({ message: 'Please log in to continue.' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('name email role department phone city isActive');
    if (!user) return res.status(401).json({ message: 'Account no longer exists.' });
    if (!user.isActive) return res.status(403).json({ message: 'Account disabled. Contact an administrator.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Session is invalid or expired. Please log in again.' });
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to perform this action.' });
  }
  next();
};
