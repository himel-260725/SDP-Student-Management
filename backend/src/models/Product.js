import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    clubId: { type: String, default: 'events_and_clubs' },
    price: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    imageUrl: { type: String, default: '/city-university-logo.jpg' },
    description: { type: String }
  },
  { timestamps: true }
);

export const ProductModel = mongoose.models.Product || mongoose.model('Product', ProductSchema);
