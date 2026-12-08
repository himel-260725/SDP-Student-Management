import mongoose from 'mongoose';

const ConvenerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    designation: { type: String },
    department: { type: String },
    avatar: { type: String },
    email: { type: String }
  },
  { _id: false }
);

const WingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    clubId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    kicker: { type: String },
    badge: { type: String },
    iconName: { type: String },
    shortDesc: { type: String },
    fullDesc: { type: String },
    bannerUrl: { type: String },
    vision: { type: String },
    weeklySchedule: { type: String },
    roomLocation: { type: String },
    conveners: [ConvenerSchema],
    keyActivities: [{ type: String }],
    pastAchievements: [
      {
        year: { type: String },
        title: { type: String },
        description: { type: String }
      }
    ],
    membershipPerks: [{ type: String }]
  },
  { _id: false }
);

const ClubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    shortName: { type: String },
    description: { type: String },
    motto: { type: String },
    establishedYear: { type: Number },
    totalMembers: { type: Number, default: 0 },
    logoUrl: { type: String },
    email: { type: String },
    hotline: { type: String },
    presidentName: { type: String },
    advisorName: { type: String },
    advisorDesignation: { type: String },
    wings: [WingSchema]
  },
  { timestamps: true }
);

export const ClubModel = mongoose.models.Club || mongoose.model('Club', ClubSchema);
