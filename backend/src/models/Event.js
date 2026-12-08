import mongoose from 'mongoose';

const RegistrationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    userId: { type: String },
    userName: { type: String, required: true },
    studentId: { type: String, required: true },
    email: { type: String, required: true },
    department: { type: String, default: 'General Studies' },
    wingSlug: { type: String },
    registeredAt: { type: String, required: true },
    ticketCode: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved'
    },
    approvedBy: { type: String },
    approvedAt: { type: String }
  },
  { _id: false }
);

const EventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    kicker: { type: String },
    clubId: {
      type: String,
      enum: ['computer_club', 'events_and_clubs'],
      required: true,
      index: true
    },
    wingSlug: {
      type: String,
      enum: ['programming', 'cyber_security', 'research', 'sports', 'cultural', 'tour'],
      required: true,
      index: true
    },
    category: { type: String, default: 'General Event' },
    description: { type: String, required: true },
    fullDetails: { type: String },
    bannerUrl: { type: String, default: '/images/programming.jpg' },
    date: { type: String, required: true, index: true },
    time: { type: String, default: '10:00 AM' },
    venue: { type: String, required: true },
    registrationDeadline: { type: String },
    capacity: { type: Number, default: 100 },
    registeredCount: { type: Number, default: 0 },
    chiefGuests: [{ type: String }],
    tags: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed'],
      default: 'upcoming'
    },
    registrations: [RegistrationSchema]
  },
  { timestamps: true }
);

export const EventModel = mongoose.models.Event || mongoose.model('Event', EventSchema);
