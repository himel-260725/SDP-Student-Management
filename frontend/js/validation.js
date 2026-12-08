export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidImageUrl(url) {
  if (typeof url !== 'string') return false;
  const s = url.trim();
  if (!s) return false;
  if (s.startsWith('/')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) return true;
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateEventForm({ title, date, venue, capacity }) {
  if (!title || !String(title).trim()) return 'Event title is required.';
  if (!date || !String(date).trim()) return 'Event date is required.';
  if (!venue || !String(venue).trim()) return 'Event venue is required.';
  if (capacity !== undefined && Number(capacity) < 1) {
    return 'Capacity must be at least 1 seat.';
  }
  return null;
}

export function validateEventRegistration({ userName, studentId, email }) {
  if (!userName || !String(userName).trim()) return 'Full student name is required.';
  if (!studentId || !String(studentId).trim()) return 'Student ID is required.';
  if (!email || !isValidEmail(email)) return 'Please enter a valid university or personal email.';
  return null;
}

export function validateNoticeForm({ title, content }) {
  if (!title || !String(title).trim()) return 'Notice title is required.';
  if (!content || !String(content).trim()) return 'Notice content is required.';
  return null;
}
