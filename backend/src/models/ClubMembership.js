import mongoose from 'mongoose';

const ClubMembershipSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    applicantName: { type: String, required: true },
    applicantEmail: { type: String, required: true, index: true },
    studentId: { type: String, required: true },
    department: { type: String, default: 'Computer Science & Engineering' },
    currentSemester: { type: String, default: '3rd Semester' },
    targetClub: {
      type: String,
      enum: ['computer_club', 'events_and_clubs'],
      required: true
    },
    targetWing: {
      type: String,
      enum: ['programming', 'cyber_security', 'research', 'sports', 'cultural', 'tour'],
      required: true
    },
    statementOfIntent: { type: String, default: '' },
    experience: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    adminNotes: { type: String, default: '' },
    reviewedBy: { type: String },
    reviewedAt: { type: String },
    submittedAt: { type: String }
  },
  { timestamps: true }
);

export const ClubMembershipModel =
  mongoose.models.ClubMembership ||
  mongoose.model('ClubMembership', ClubMembershipSchema);
