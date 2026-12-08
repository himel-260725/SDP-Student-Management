import { dataService } from '../services/dataService.js';
import { sanitizePlainObject, sanitizeString, isValidImageUrl } from '../utils/validators.js';

export async function getAnnouncements(_req, res) {
  const announcements = await dataService.getAnnouncements();
  res.json({ success: true, announcements });
}

export async function createAnnouncement(req, res) {
  const body = sanitizePlainObject(req.body || {});
  const title = sanitizeString(body.title, 160);
  const content = sanitizeString(body.content, 2000);
  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: 'Announcement title and content are required.'
    });
  }

  const rawImageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
  if (rawImageUrl && !isValidImageUrl(rawImageUrl)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid notice image URL.'
    });
  }

  const created = await dataService.createAnnouncement({
    id: `ann-${Date.now()}`,
    title,
    content,
    clubId: sanitizeString(body.clubId, 40) || 'all',
    priority: ['normal', 'important', 'urgent', 'competition'].includes(body.priority)
      ? body.priority
      : 'normal',
    category: sanitizeString(body.category, 80) || 'Official Circular',
    pinned: Boolean(body.pinned),
    imageUrl: rawImageUrl || undefined,
    attachmentName: sanitizeString(body.attachmentName, 140) || undefined,
    date: new Date().toISOString().split('T')[0],
    author: sanitizeString(body.authorName, 100) || req.authUser?.name || 'CUEC Event Directorate',
    authorRole:
      sanitizeString(body.authorRole, 80) ||
      (req.authUser?.role === 'administrator' ? 'Administrator' : 'Event Controller')
  });

  res.status(201).json({ success: true, announcement: created });
}

export async function updateAnnouncement(req, res) {
  const body = sanitizePlainObject(req.body || {});
  const patch = {};
  if (typeof body.title === 'string' && body.title.trim()) {
    patch.title = sanitizeString(body.title, 160);
  }
  if (typeof body.content === 'string' && body.content.trim()) {
    patch.content = sanitizeString(body.content, 2000);
  }
  if (typeof body.clubId === 'string') {
    patch.clubId = sanitizeString(body.clubId, 40) || 'all';
  }
  if (['normal', 'important', 'urgent', 'competition'].includes(body.priority)) {
    patch.priority = body.priority;
  }
  if (typeof body.category === 'string') {
    patch.category = sanitizeString(body.category, 80) || 'Official Circular';
  }
  if (typeof body.pinned === 'boolean') {
    patch.pinned = body.pinned;
  }
  if (typeof body.attachmentName === 'string') {
    patch.attachmentName = sanitizeString(body.attachmentName, 140) || undefined;
  }
  if (typeof body.imageUrl === 'string') {
    const raw = body.imageUrl.trim();
    if (raw && !isValidImageUrl(raw)) {
      return res.status(400).json({ success: false, message: 'Invalid notice image URL.' });
    }
    patch.imageUrl = raw || undefined;
  }

  const updated = await dataService.updateAnnouncement(req.params.id, patch);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'Announcement not found.' });
  }
  res.json({ success: true, announcement: updated });
}

export async function deleteAnnouncement(req, res) {
  const removed = await dataService.deleteAnnouncement(req.params.id);
  if (!removed) {
    return res.status(404).json({ success: false, message: 'Announcement not found.' });
  }
  res.json({ success: true, message: 'Announcement removed.' });
}
