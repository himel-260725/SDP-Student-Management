export function formatEventDateParts(dateStr) {
  if (!dateStr) return { day: '08', month: 'NOV', full: 'TBA' };
  const dateObj = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dateObj.getTime())) {
    const parts = String(dateStr).split('-');
    return { day: parts[2] || '08', month: 'NOV', full: dateStr };
  }
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const full = dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  return { day, month, full };
}

export function getClubLabel(clubId) {
  if (clubId === 'computer_club') return 'Computer Clubs';
  if (clubId === 'events_and_clubs') return 'Events & Clubs';
  return 'All University Clubs';
}

export function getWingLabel(wingSlug) {
  const labels = {
    programming: 'Programming Club',
    cyber_security: 'Cyber Security Club',
    research: 'Research Club',
    sports: 'Sports Club',
    cultural: 'Cultural Club',
    tour: 'Tour & Picnic Club'
  };
  return labels[wingSlug] || 'Campus Wing';
}

export function getSeatOccupancyPercent(registeredCount, capacity) {
  if (!capacity || capacity <= 0) return 0;
  return Math.min(100, Math.round(((registeredCount || 0) / capacity) * 100));
}
