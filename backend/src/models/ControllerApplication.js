import mongoose from 'mongoose';

const ControllerApplicationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    studentId: { type: String, required: true },
    department: { type: String, default: 'Computer Science & Engineering' },
    assignedWing: {
      type: String,
      enum: ['programming', 'cyber_security', 'research', 'sports', 'cultural', 'tour'],
      required: true
    },
    clubAffiliation: {
      type: String,
      enum: ['computer_club', 'events_and_clubs'],
      required: true
    },
    reason: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    reviewedBy: { type: String },
    reviewedAt: { type: String },
    appliedAt: { type: String }
  },
  { timestamps: true }
);

export const ControllerApplicationModel =
  mongoose.models.ControllerApplication ||
  mongoose.model('ControllerApplication', ControllerApplicationSchema);
