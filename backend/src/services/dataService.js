import { isMongoConnected } from '../config/database.js';
import { UserModel } from '../models/User.js';
import { ClubModel } from '../models/Club.js';
import { EventModel } from '../models/Event.js';
import { AnnouncementModel } from '../models/Announcement.js';
import { GalleryItemModel } from '../models/GalleryItem.js';
import { ControllerApplicationModel } from '../models/ControllerApplication.js';
import { ClubMembershipModel } from '../models/ClubMembership.js';
import {
  INITIAL_USERS,
  INITIAL_CLUBS,
  INITIAL_EVENTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_GALLERY,
  INITIAL_CLUB_MEMBERSHIPS
} from '../utils/seedData.js';

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function stripMongoInternal(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  delete obj.passwordHash;
  return obj;
}

const memoryStore = {
  users: clone(INITIAL_USERS),
  clubs: clone(INITIAL_CLUBS),
  events: clone(INITIAL_EVENTS),
  announcements: clone(INITIAL_ANNOUNCEMENTS),
  gallery: clone(INITIAL_GALLERY),
  controllerApplications: [],
  clubMemberships: clone(INITIAL_CLUB_MEMBERSHIPS)
};

export async function ensureMongoSeeded() {
  if (!isMongoConnected()) return;

  const [userCount, clubCount, eventCount, annCount, galCount, memCount] = await Promise.all([
    UserModel.countDocuments(),
    ClubModel.countDocuments(),
    EventModel.countDocuments(),
    AnnouncementModel.countDocuments(),
    GalleryItemModel.countDocuments(),
    ClubMembershipModel.countDocuments()
  ]);

  if (userCount === 0) {
    await UserModel.insertMany(INITIAL_USERS);
  } else {
    for (const seedUser of INITIAL_USERS) {
      const exists = await UserModel.findOne({ email: seedUser.email.toLowerCase() }).lean();
      if (!exists) {
        await UserModel.create(seedUser);
      }
    }
  }
  if (clubCount === 0) await ClubModel.insertMany(INITIAL_CLUBS);
  if (eventCount === 0) {
    await EventModel.insertMany(INITIAL_EVENTS);
  } else {
    await EventModel.deleteMany({ id: { $in: ['evt-101', 'evt-103', 'evt-104'] } });
  }
  if (annCount === 0) await AnnouncementModel.insertMany(INITIAL_ANNOUNCEMENTS);
  if (galCount === 0) await GalleryItemModel.insertMany(INITIAL_GALLERY);
  if (memCount === 0) await ClubMembershipModel.insertMany(INITIAL_CLUB_MEMBERSHIPS);
}

export const dataService = {
  // ---------------- USERS ----------------
  async getUsers() {
    if (isMongoConnected()) {
      const docs = await UserModel.find().lean();
      return docs.map(stripMongoInternal);
    }
    return memoryStore.users.map(stripMongoInternal);
  },

  async findUserById(id) {
    if (!id) return null;
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ id }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.users.find((u) => u.id === id);
    return stripMongoInternal(found);
  },

  async findUserByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) return null;
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ email: normalized }).lean();
      return doc || null;
    }
    return memoryStore.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  async findUserByEmailOrStudentId(email, studentId) {
    const normEmail = String(email || '').trim().toLowerCase();
    const normId = String(studentId || '').trim();
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({
        $or: [{ email: normEmail }, { studentId: normId }]
      }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.users.find(
      (u) => u.email.toLowerCase() === normEmail || u.studentId === normId
    );
    return stripMongoInternal(found);
  },

  async createUser(userObj) {
    if (isMongoConnected()) {
      const created = await UserModel.create(userObj);
      return stripMongoInternal(created);
    }
    memoryStore.users.push(userObj);
    return stripMongoInternal(userObj);
  },

  async updateUser(id, patch) {
    if (isMongoConnected()) {
      const updated = await UserModel.findOneAndUpdate({ id }, { $set: patch }, { new: true }).lean();
      return stripMongoInternal(updated);
    }
    const idx = memoryStore.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    memoryStore.users[idx] = { ...memoryStore.users[idx], ...patch };
    return stripMongoInternal(memoryStore.users[idx]);
  },

  // ---------------- CLUBS ----------------
  async getClubs() {
    if (isMongoConnected()) {
      const docs = await ClubModel.find().lean();
      return docs.map(stripMongoInternal);
    }
    return clone(memoryStore.clubs);
  },

  async getClubById(id) {
    if (isMongoConnected()) {
      const doc = await ClubModel.findOne({ id }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.clubs.find((c) => c.id === id);
    return found ? clone(found) : null;
  },

  async incrementClubMembers(clubId, delta = 1) {
    if (isMongoConnected()) {
      const updated = await ClubModel.findOneAndUpdate(
        { id: clubId },
        { $inc: { totalMembers: delta } },
        { new: true }
      ).lean();
      return stripMongoInternal(updated);
    }
    const club = memoryStore.clubs.find((c) => c.id === clubId);
    if (!club) return null;
    club.totalMembers = Math.max(0, (club.totalMembers || 0) + delta);
    return clone(club);
  },

  // ---------------- EVENTS (PRIMARY FOCUS) ----------------
  async getEvents(filters = {}) {
    let list;
    if (isMongoConnected()) {
      const query = {};
      if (filters.clubId && filters.clubId !== 'all') query.clubId = filters.clubId;
      if (filters.wingSlug && filters.wingSlug !== 'all') query.wingSlug = filters.wingSlug;
      if (filters.status && filters.status !== 'all') query.status = filters.status;
      const docs = await EventModel.find(query).sort({ date: 1 }).lean();
      list = docs.map(stripMongoInternal);
    } else {
      list = clone(memoryStore.events).filter((evt) => {
        if (filters.clubId && filters.clubId !== 'all' && evt.clubId !== filters.clubId) return false;
        if (filters.wingSlug && filters.wingSlug !== 'all' && evt.wingSlug !== filters.wingSlug) {
          return false;
        }
        if (filters.status && filters.status !== 'all' && evt.status !== filters.status) return false;
        return true;
      });
      list.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }

    if (filters.search && String(filters.search).trim()) {
      const q = String(filters.search).trim().toLowerCase();
      list = list.filter(
        (evt) =>
          evt.title.toLowerCase().includes(q) ||
          evt.description.toLowerCase().includes(q) ||
          evt.venue.toLowerCase().includes(q) ||
          (evt.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  },

  async getEventById(id) {
    if (isMongoConnected()) {
      const doc = await EventModel.findOne({ id }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.events.find((e) => e.id === id);
    return found ? clone(found) : null;
  },

  async createEvent(eventObj) {
    if (isMongoConnected()) {
      const created = await EventModel.create(eventObj);
      return stripMongoInternal(created);
    }
    memoryStore.events.unshift(eventObj);
    return clone(eventObj);
  },

  async updateEvent(id, patch) {
    if (isMongoConnected()) {
      const updated = await EventModel.findOneAndUpdate(
        { id },
        { $set: patch },
        { new: true }
      ).lean();
      return stripMongoInternal(updated);
    }
    const idx = memoryStore.events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    memoryStore.events[idx] = { ...memoryStore.events[idx], ...patch };
    return clone(memoryStore.events[idx]);
  },

  async deleteEvent(id) {
    if (isMongoConnected()) {
      const res = await EventModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = memoryStore.events.length;
    memoryStore.events = memoryStore.events.filter((e) => e.id !== id);
    return memoryStore.events.length < before;
  },

  // ---------------- ANNOUNCEMENTS ----------------
  async getAnnouncements() {
    if (isMongoConnected()) {
      const docs = await AnnouncementModel.find().sort({ date: -1 }).lean();
      return docs.map(stripMongoInternal);
    }
    return clone(memoryStore.announcements);
  },

  async createAnnouncement(item) {
    if (isMongoConnected()) {
      const created = await AnnouncementModel.create(item);
      return stripMongoInternal(created);
    }
    memoryStore.announcements.unshift(item);
    return clone(item);
  },

  async updateAnnouncement(id, patch) {
    if (isMongoConnected()) {
      const updated = await AnnouncementModel.findOneAndUpdate(
        { id },
        { $set: patch },
        { new: true }
      ).lean();
      return stripMongoInternal(updated);
    }
    const idx = memoryStore.announcements.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    memoryStore.announcements[idx] = { ...memoryStore.announcements[idx], ...patch };
    return clone(memoryStore.announcements[idx]);
  },

  async deleteAnnouncement(id) {
    if (isMongoConnected()) {
      const res = await AnnouncementModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = memoryStore.announcements.length;
    memoryStore.announcements = memoryStore.announcements.filter((a) => a.id !== id);
    return memoryStore.announcements.length < before;
  },

  // ---------------- GALLERY ----------------
  async getGallery() {
    if (isMongoConnected()) {
      const docs = await GalleryItemModel.find().sort({ date: -1 }).lean();
      return docs.map(stripMongoInternal);
    }
    return clone(memoryStore.gallery);
  },

  async likeGalleryItem(id) {
    if (isMongoConnected()) {
      const updated = await GalleryItemModel.findOneAndUpdate(
        { id },
        { $inc: { likes: 1 } },
        { new: true }
      ).lean();
      return stripMongoInternal(updated);
    }
    const item = memoryStore.gallery.find((g) => g.id === id);
    if (!item) return null;
    item.likes = (item.likes || 0) + 1;
    return clone(item);
  },

  async createGalleryItem(item) {
    if (isMongoConnected()) {
      const created = await GalleryItemModel.create(item);
      return stripMongoInternal(created);
    }
    memoryStore.gallery.unshift(item);
    return clone(item);
  },

  async deleteGalleryItem(id) {
    if (isMongoConnected()) {
      const res = await GalleryItemModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = memoryStore.gallery.length;
    memoryStore.gallery = memoryStore.gallery.filter((g) => g.id !== id);
    return memoryStore.gallery.length < before;
  },

  // ---------------- CLUB MEMBERSHIPS ----------------
  async getClubMemberships(filters = {}) {
    let list;
    if (isMongoConnected()) {
      const query = {};
      if (filters.targetClub && filters.targetClub !== 'all') query.targetClub = filters.targetClub;
      if (filters.targetWing && filters.targetWing !== 'all') query.targetWing = filters.targetWing;
      if (filters.status && filters.status !== 'all') query.status = filters.status;
      const docs = await ClubMembershipModel.find(query).sort({ submittedAt: -1 }).lean();
      list = docs.map(stripMongoInternal);
    } else {
      list = clone(memoryStore.clubMemberships).filter((m) => {
        if (filters.targetClub && filters.targetClub !== 'all' && m.targetClub !== filters.targetClub) return false;
        if (filters.targetWing && filters.targetWing !== 'all' && m.targetWing !== filters.targetWing) return false;
        if (filters.status && filters.status !== 'all' && m.status !== filters.status) return false;
        return true;
      });
    }
    return list;
  },

  async findClubMembershipById(id) {
    if (!id) return null;
    if (isMongoConnected()) {
      const doc = await ClubMembershipModel.findOne({ id }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.clubMemberships.find((m) => m.id === id);
    return found ? clone(found) : null;
  },

  async findExistingClubMembership(email, studentId, targetWing) {
    const normEmail = String(email || '').trim().toLowerCase();
    const normId = String(studentId || '').trim();
    if (isMongoConnected()) {
      const doc = await ClubMembershipModel.findOne({
        targetWing,
        status: { $in: ['pending', 'approved'] },
        $or: [{ applicantEmail: normEmail }, { studentId: normId }]
      }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.clubMemberships.find(
      (m) =>
        m.targetWing === targetWing &&
        (m.status === 'pending' || m.status === 'approved') &&
        (m.applicantEmail.toLowerCase() === normEmail || m.studentId === normId)
    );
    return found ? clone(found) : null;
  },

  async createClubMembership(item) {
    if (isMongoConnected()) {
      const created = await ClubMembershipModel.create(item);
      return stripMongoInternal(created);
    }
    memoryStore.clubMemberships.unshift(item);
    return clone(item);
  },

  async updateClubMembership(id, patch) {
    if (isMongoConnected()) {
      const updated = await ClubMembershipModel.findOneAndUpdate(
        { id },
        { $set: patch },
        { new: true }
      ).lean();
      return stripMongoInternal(updated);
    }
    const idx = memoryStore.clubMemberships.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    memoryStore.clubMemberships[idx] = { ...memoryStore.clubMemberships[idx], ...patch };
    return clone(memoryStore.clubMemberships[idx]);
  },

  async deleteClubMembership(id) {
    if (isMongoConnected()) {
      const res = await ClubMembershipModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = memoryStore.clubMemberships.length;
    memoryStore.clubMemberships = memoryStore.clubMemberships.filter((m) => m.id !== id);
    return memoryStore.clubMemberships.length < before;
  },

  // ---------------- CONTROLLER APPLICATIONS ----------------
  async getControllerApplications() {
    if (isMongoConnected()) {
      const docs = await ControllerApplicationModel.find().sort({ appliedAt: -1 }).lean();
      return docs.map(stripMongoInternal);
    }
    return clone(memoryStore.controllerApplications);
  },

  async findControllerApplicationById(id) {
    if (!id) return null;
    if (isMongoConnected()) {
      const doc = await ControllerApplicationModel.findOne({ id }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.controllerApplications.find((a) => a.id === id);
    return found ? clone(found) : null;
  },

  async findPendingControllerApplicationByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) return null;
    if (isMongoConnected()) {
      const doc = await ControllerApplicationModel.findOne({
        email: normalized,
        status: 'pending'
      }).lean();
      return stripMongoInternal(doc);
    }
    const found = memoryStore.controllerApplications.find(
      (a) => a.email.toLowerCase() === normalized && a.status === 'pending'
    );
    return found ? clone(found) : null;
  },

  async createControllerApplication(appObj) {
    if (isMongoConnected()) {
      const created = await ControllerApplicationModel.create(appObj);
      return stripMongoInternal(created);
    }
    memoryStore.controllerApplications.unshift(appObj);
    return clone(appObj);
  },

  async updateControllerApplication(id, patch) {
    if (isMongoConnected()) {
      const updated = await ControllerApplicationModel.findOneAndUpdate(
        { id },
        { $set: patch },
        { new: true }
      ).lean();
      return stripMongoInternal(updated);
    }
    const idx = memoryStore.controllerApplications.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    memoryStore.controllerApplications[idx] = {
      ...memoryStore.controllerApplications[idx],
      ...patch
    };
    return clone(memoryStore.controllerApplications[idx]);
  },

  // ---------------- STATS ----------------
  async getStats() {
    const [events, clubs, users] = await Promise.all([
      this.getEvents(),
      this.getClubs(),
      this.getUsers()
    ]);

    const totalRegistrations = events.reduce(
      (sum, evt) => sum + (Array.isArray(evt.registrations) ? evt.registrations.length : evt.registeredCount || 0),
      0
    );
    const totalCapacity = events.reduce((sum, evt) => sum + (evt.capacity || 0), 0);
    const upcomingEvents = events.filter((e) => e.status === 'upcoming').length;

    return {
      totalEvents: events.length,
      upcomingEvents,
      totalRegistrations,
      totalCapacity,
      totalClubs: clubs.length,
      totalUsers: users.length
    };
  }
};
