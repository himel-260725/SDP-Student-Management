import { dataService } from '../services/dataService.js';
import {
  sanitizePlainObject,
  sanitizeString,
  isValidImageUrl,
  getClubForWing
} from '../utils/validators.js';

export async function getGallery(_req, res) {
  const gallery = await dataService.getGallery();
  res.json({ success: true, gallery });
}

export async function likeGalleryItem(req, res) {
  const updated = await dataService.likeGalleryItem(req.params.id);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'Gallery photo not found.' });
  }
  res.json({ success: true, item: updated });
}

export async function createGalleryItem(req, res) {
  const body = sanitizePlainObject(req.body || {});
  const title = sanitizeString(body.title, 140);
  const rawImageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

  if (!title || !isValidImageUrl(rawImageUrl)) {
    return res.status(400).json({
      success: false,
      message: 'Valid photo title and image URL are required.'
    });
  }

  const wingSlug = sanitizeString(body.wingSlug, 40) || 'cultural';
  const clubId = sanitizeString(body.clubId, 40) || getClubForWing(wingSlug);

  const created = await dataService.createGalleryItem({
    id: `gal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    imageUrl: rawImageUrl,
    clubId,
    wingSlug,
    eventName: sanitizeString(body.eventName, 140),
    caption: sanitizeString(body.caption, 400),
    date: new Date().toISOString().split('T')[0],
    likes: 0
  });

  res.status(201).json({ success: true, item: created });
}

export async function deleteGalleryItem(req, res) {
  const removed = await dataService.deleteGalleryItem(req.params.id);
  if (!removed) {
    return res.status(404).json({ success: false, message: 'Gallery photo not found.' });
  }
  res.json({ success: true, message: 'Gallery photo removed.' });
}
