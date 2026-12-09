import mongoose from 'mongoose';

const categories = [
  'Roads', 'Waste Management', 'Water Supply', 'Electricity', 'Public Parks',
  'Amenities Petitions', 'Borewell & Watersupply', 'Bus Stand Maintenance',
  'Canal Cleaning', 'Other'
];
const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
  category: { type: String, required: true, enum: categories, default: 'Roads' },
  location: {
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    address: { type: String, required: true, trim: true, maxlength: 300 },
  },
  status: { type: String, enum: statuses, default: 'Pending' },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  images: [{ type: String }],
  proofOfWork: [{ type: String }],
  remarks: [{
    text: { type: String, required: true, maxlength: 1000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    authorName: { type: String },
    authorRole: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  }],
  statusHistory: [{
    status: { type: String, enum: statuses, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    remark: { type: String, maxlength: 1000, default: '' },
  }],
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String, maxlength: 1000, default: '' },
    submittedAt: Date,
  },
  resolvedAt: { type: Date, default: null },
}, { timestamps: true });

complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ category: 1, createdAt: -1 });
complaintSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

export default mongoose.model('Complaint', complaintSchema);
