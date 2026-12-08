import mongoose from 'mongoose';

const GalleryItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    clubId: { type: String, default: 'events_and_clubs' },
    wingSlug: { type: String, default: 'cultural' },
    eventName: { type: String },
    caption: { type: String },
    date: { type: String },
    likes: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const GalleryItemModel =
  mongoose.models.GalleryItem || mongoose.model('GalleryItem', GalleryItemSchema);
