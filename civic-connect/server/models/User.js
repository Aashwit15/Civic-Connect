import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['citizen', 'officer', 'admin'], default: 'citizen', immutable: true },
  department: { type: String, trim: true, maxlength: 100, default: null },
  phone: { type: String, trim: true, maxlength: 25, default: '' },
  isActive: { type: Boolean, default: true },
  avatar: { type: String, default: '' },
  city: { type: String, trim: true, maxlength: 80, default: 'Patiala' },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
