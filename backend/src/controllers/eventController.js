import { dataService } from '../services/dataService.js';
import {
  sanitizeString,
  sanitizePlainObject,
  isValidEmail,
  isValidImageUrl,
  getClubForWing
} from '../utils/validators.js';

const DEFAULT_WING_BANNERS = {
  programming: '/images/programming.jpg',
  cyber_security: '/images/cyber_security.jpg',
  research: '/images/research.jpg',
  sports: '/images/sports_field.jpg',
  cultural: '/images/cultural.jpg',
  tour: '/images/tour.jpg'
};

export async function getEvents(req, res) {
  const { clubId, wingSlug, status, search } = req.query;
  const events = await dataService.getEvents({
    clubId: typeof clubId === 'string' ? clubId : undefined,
    wingSlug: typeof wingSlug === 'string' ? wingSlug : undefined,
    status: typeof status === 'string' ? status : undefined,
    search: typeof search === 'string' ? search : undefined
  });
  res.json({ success: true, events });
}

export async function getEventById(req, res) {
  const evt = await dataService.getEventById(req.params.id);
  if (!evt) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }
  res.json({ success: true, event: evt });
}

export async function createEvent(req, res) {
  const body = sanitizePlainObject(req.body || {});
  const title = sanitizeString(body.title, 160);
  const wingSlug = sanitizeString(body.wingSlug, 40) || 'programming';
  const clubId = sanitizeString(body.clubId, 40) || getClubForWing(wingSlug);
  const category = sanitizeString(body.category, 60) || 'Workshop';
  const date = sanitizeString(body.date, 30);
  const time = sanitizeString(body.time, 60) || '10:00 AM';
  const venue = sanitizeString(body.venue, 160);
  const registrationDeadline = sanitizeString(body.registrationDeadline, 30) || date;
  const description = sanitizeString(body.description, 1000) || title;
  const fullDetails = sanitizeString(body.fullDetails, 3000) || description;
  const kicker =
    sanitizeString(body.kicker, 120) ||
    `${category.toUpperCase()} · ${wingSlug.replace('_', ' ').toUpperCase()}`;
  const capacity = Math.max(10, Number(body.capacity) || 100);
  const status = ['upcoming', 'ongoing', 'completed'].includes(body.status)
    ? body.status
    : 'upcoming';

  if (!title || !date || !venue) {
    return res.status(400).json({
      success: false,
      message: 'Event title, date, and venue are required.'
    });
  }

  let bannerUrl = DEFAULT_WING_BANNERS[wingSlug] || '/images/programming.jpg';
  if (body.bannerUrl) {
    if (!isValidImageUrl(body.bannerUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid banner image URL.'
      });
    }
    bannerUrl = sanitizeString(body.bannerUrl, 500);
  }

  const chiefGuests = Array.isArray(body.chiefGuests)
    ? body.chiefGuests.map((g) => sanitizeString(g, 100)).filter(Boolean)
    : typeof body.chiefGuests === 'string'
    ? body.chiefGuests
        .split(',')
        .map((g) => sanitizeString(g, 100))
        .filter(Boolean)
    : [];

  const tags = Array.isArray(body.tags)
    ? body.tags.map((t) => sanitizeString(t, 40)).filter(Boolean)
    : typeof body.tags === 'string'
    ? body.tags
        .split(',')
        .map((t) => sanitizeString(t, 40))
        .filter(Boolean)
    : [category, wingSlug.replace('_', ' ')];

  const newEvent = {
    id: `evt-${Date.now()}`,
    title,
    kicker,
    clubId,
    wingSlug,
    category,
    description,
    fullDetails,
    bannerUrl,
    date,
    time,
    venue,
    registrationDeadline,
    capacity,
    registeredCount: 0,
    chiefGuests,
    tags,
    isFeatured: Boolean(body.isFeatured ?? true),
    status,
    registrations: []
  };

  const saved = await dataService.createEvent(newEvent);
  res.status(201).json({ success: true, event: saved });
}

export async function updateEvent(req, res) {
  const existing = await dataService.getEventById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }

  const body = sanitizePlainObject(req.body || {});
  const patch = {};

  if (body.title !== undefined) patch.title = sanitizeString(body.title, 160);
  if (body.kicker !== undefined) patch.kicker = sanitizeString(body.kicker, 120);
  if (body.wingSlug !== undefined) {
    patch.wingSlug = sanitizeString(body.wingSlug, 40);
    if (!body.clubId) patch.clubId = getClubForWing(patch.wingSlug);
  }
  if (body.clubId !== undefined) patch.clubId = sanitizeString(body.clubId, 40);
  if (body.category !== undefined) patch.category = sanitizeString(body.category, 60);
  if (body.description !== undefined) patch.description = sanitizeString(body.description, 1000);
  if (body.fullDetails !== undefined) patch.fullDetails = sanitizeString(body.fullDetails, 3000);
  if (body.date !== undefined) patch.date = sanitizeString(body.date, 30);
  if (body.time !== undefined) patch.time = sanitizeString(body.time, 60);
  if (body.venue !== undefined) patch.venue = sanitizeString(body.venue, 160);
  if (body.registrationDeadline !== undefined) {
    patch.registrationDeadline = sanitizeString(body.registrationDeadline, 30);
  }
  if (body.capacity !== undefined) patch.capacity = Math.max(10, Number(body.capacity) || 100);
  if (body.status !== undefined && ['upcoming', 'ongoing', 'completed'].includes(body.status)) {
    patch.status = body.status;
  }
  if (body.isFeatured !== undefined) patch.isFeatured = Boolean(body.isFeatured);
  if (body.bannerUrl !== undefined && body.bannerUrl !== '') {
    if (!isValidImageUrl(body.bannerUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid banner image URL.' });
    }
    patch.bannerUrl = sanitizeString(body.bannerUrl, 500);
  }
  if (body.chiefGuests !== undefined) {
    patch.chiefGuests = Array.isArray(body.chiefGuests)
      ? body.chiefGuests.map((g) => sanitizeString(g, 100)).filter(Boolean)
      : String(body.chiefGuests)
          .split(',')
          .map((g) => sanitizeString(g, 100))
          .filter(Boolean);
  }
  if (body.tags !== undefined) {
    patch.tags = Array.isArray(body.tags)
      ? body.tags.map((t) => sanitizeString(t, 40)).filter(Boolean)
      : String(body.tags)
          .split(',')
          .map((t) => sanitizeString(t, 40))
          .filter(Boolean);
  }

  const updated = await dataService.updateEvent(req.params.id, patch);
  res.json({ success: true, event: updated });
}

export async function deleteEvent(req, res) {
  const deleted = await dataService.deleteEvent(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }
  res.json({ success: true, message: 'Event removed successfully.' });
}

export async function registerForEvent(req, res) {
  const evt = await dataService.getEventById(req.params.id);
  if (!evt) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }

  const body = sanitizePlainObject(req.body || {});
  const userName = sanitizeString(body.userName, 100);
  const studentId = sanitizeString(body.studentId, 50);
  const email = sanitizeString(body.email, 120).toLowerCase();
  const userId = sanitizeString(body.userId, 60) || req.authUser?.id;
  const department = sanitizeString(body.department, 100) || 'General Studies';

  if (!userName || !studentId || !email) {
    return res.status(400).json({
      success: false,
      message: 'Student name, Student ID, and email are required for event registration.'
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid university or personal email address.'
    });
  }

  const registrations = Array.isArray(evt.registrations) ? [...evt.registrations] : [];
  const alreadyRegistered = registrations.find(
    (r) =>
      r.studentId.toLowerCase() === studentId.toLowerCase() ||
      r.email.toLowerCase() === email
  );

  if (alreadyRegistered) {
    return res.status(400).json({
      success: false,
      message: 'You are already registered for this event.',
      registration: alreadyRegistered
    });
  }

  if (registrations.length >= (evt.capacity || 100)) {
    return res.status(400).json({
      success: false,
      message: 'This event has reached full capacity.'
    });
  }

  const wingPrefix = (evt.wingSlug || 'EVT').substring(0, 3).toUpperCase();
  const registration = {
    id: `reg-${Date.now()}`,
    userId: userId || `guest-${Date.now()}`,
    userName,
    studentId,
    email,
    department,
    wingSlug: evt.wingSlug,
    registeredAt: new Date().toISOString(),
    ticketCode: `CUEC-${wingPrefix}-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'pending'
  };

  registrations.unshift(registration);
  const updated = await dataService.updateEvent(evt.id, {
    registrations,
    registeredCount: registrations.filter((r) => r.status !== 'rejected').length
  });

  res.status(201).json({
    success: true,
    message: `Registration confirmed for ${evt.title}!`,
    registration,
    event: updated
  });
}

export async function approveRegistration(req, res) {
  const evt = await dataService.getEventById(req.params.id);
  if (!evt) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }

  const body = sanitizePlainObject(req.body || {});
  const registrations = Array.isArray(evt.registrations) ? [...evt.registrations] : [];
  const regId = req.params.regId || body.regId;

  if (regId) {
    const idx = registrations.findIndex((r) => r.id === regId);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Registration record not found.' });
    }
    registrations[idx] = {
      ...registrations[idx],
      status: 'approved',
      approvedBy: req.authUser?.name || 'Event Controller',
      approvedAt: new Date().toISOString()
    };

    const updated = await dataService.updateEvent(evt.id, {
      registrations,
      registeredCount: registrations.filter((r) => r.status !== 'rejected').length
    });

    return res.json({
      success: true,
      message: `Pass approved for ${registrations[idx].userName}.`,
      registration: registrations[idx],
      event: updated
    });
  }

  // Direct manual add & approve by controller/admin
  const userName = sanitizeString(body.userName, 100);
  const studentId = sanitizeString(body.studentId, 50);
  const email = sanitizeString(body.email, 120).toLowerCase();
  const department = sanitizeString(body.department, 100) || 'Computer Science & Engineering';

  if (!userName || !studentId || !email || !isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Valid student name, ID, and email are required.'
    });
  }

  const wingPrefix = (evt.wingSlug || 'EVT').substring(0, 3).toUpperCase();
  const newReg = {
    id: `reg-${Date.now()}`,
    userId: `usr-${studentId.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`,
    userName,
    studentId,
    email,
    department,
    wingSlug: evt.wingSlug,
    registeredAt: new Date().toISOString(),
    ticketCode: `CUEC-${wingPrefix}-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'approved',
    approvedBy: req.authUser?.name || 'Event Controller',
    approvedAt: new Date().toISOString()
  };

  registrations.unshift(newReg);
  const updated = await dataService.updateEvent(evt.id, {
    registrations,
    registeredCount: registrations.filter((r) => r.status !== 'rejected').length
  });

  res.status(201).json({
    success: true,
    message: `${userName} added and approved for ${evt.title}.`,
    registration: newReg,
    event: updated
  });
}

export async function rejectRegistration(req, res) {
  const evt = await dataService.getEventById(req.params.id);
  if (!evt) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }

  const registrations = Array.isArray(evt.registrations) ? [...evt.registrations] : [];
  const idx = registrations.findIndex((r) => r.id === req.params.regId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Registration record not found.' });
  }

  registrations[idx] = {
    ...registrations[idx],
    status: 'rejected'
  };

  const updated = await dataService.updateEvent(evt.id, {
    registrations,
    registeredCount: registrations.filter((r) => r.status !== 'rejected').length
  });

  res.json({
    success: true,
    message: `Registration for ${registrations[idx].userName} marked as rejected.`,
    event: updated
  });
}

export async function deleteRegistration(req, res) {
  const evt = await dataService.getEventById(req.params.id);
  if (!evt) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }

  const registrations = (evt.registrations || []).filter((r) => r.id !== req.params.regId);
  const updated = await dataService.updateEvent(evt.id, {
    registrations,
    registeredCount: registrations.filter((r) => r.status !== 'rejected').length
  });

  res.json({
    success: true,
    message: 'Registration record removed.',
    event: updated
  });
}
