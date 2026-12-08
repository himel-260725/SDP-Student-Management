import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String },
    role: {
      type: String,
      enum: ['user', 'controller', 'administrator'],
      default: 'user'
    },
    studentId: { type: String, required: true },
    department: { type: String, default: 'Computer Science & Engineering' },
    batch: { type: String, default: '58th Batch' },
    semester: { type: String, default: '4th Semester' },
    clubAffiliation: {
      type: String,
      enum: ['computer_club', 'events_and_clubs']
    },
    assignedWing: {
      type: String,
      enum: ['programming', 'cyber_security', 'research', 'sports', 'cultural', 'tour']
    },
    avatar: { type: String, default: '/city-university-logo.jpg' },
    phone: { type: String },
    joinedAt: { type: String }
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
