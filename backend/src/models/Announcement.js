import mongoose from 'mongoose';

const AnnouncementSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    clubId: { type: String, default: 'all' },
    priority: {
      type: String,
      enum: ['normal', 'important', 'urgent', 'competition'],
      default: 'normal'
    },
    category: { type: String, default: 'Official Circular' },
    pinned: { type: Boolean, default: false },
    imageUrl: { type: String },
    date: { type: String, required: true },
    author: { type: String, default: 'CUEC Event Directorate' },
    authorRole: { type: String, default: 'Event Controller' },
    attachmentName: { type: String }
  },
  { timestamps: true }
);

export const AnnouncementModel =
  mongoose.models.Announcement || mongoose.model('Announcement', AnnouncementSchema);
