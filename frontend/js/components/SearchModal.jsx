import React, { useState } from 'react';
import { Search, X, Calendar, Bell, ArrowRight } from 'lucide-react';
import styles from './SearchModal.module.css';

export function SearchModal({
  isOpen,
  onClose,
  events,
  announcements,
  onSelectEvent,
  onSelectAnnouncement
}) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedEvents = (events || []).filter(
    (e) =>
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q) ||
      (e.tags || []).some((t) => t.toLowerCase().includes(q))
  );

  const matchedNotices = (announcements || []).filter(
    (a) => !q || a.title.toLowerCase().includes(q)
  );

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <div className={styles.inputBar}>
          <Search style={{ width: '1.1rem', height: '1.1rem', color: '#D40000' }} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, venues, or notices..."
            className={styles.input}
          />
          <button type="button" onClick={onClose} className={styles.closeBtn} aria-label="Close search">
            <X style={{ width: '1.1rem', height: '1.1rem' }} />
          </button>
        </div>

        <div className={styles.results}>
          {matchedEvents.length > 0 && (
            <>
              <div className={styles.sectionLabel}>Events ({matchedEvents.length})</div>
              {matchedEvents.slice(0, 5).map((evt) => (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => {
                    onSelectEvent(evt);
                    onClose();
                  }}
                  className={styles.resultItem}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Calendar style={{ width: '1rem', height: '1rem', color: '#D40000', flexShrink: 0 }} />
                    <div>
                      <div className={styles.itemTitle}>{evt.title}</div>
                      <div className={styles.itemSub}>
                        {evt.date} · {evt.venue}
                      </div>
                    </div>
                  </div>
                  <ArrowRight style={{ width: '0.9rem', height: '0.9rem', color: '#a3a3a3' }} />
                </button>
              ))}
            </>
          )}

          {matchedNotices.length > 0 && (
            <>
              <div className={styles.sectionLabel}>Notices ({matchedNotices.length})</div>
              {matchedNotices.slice(0, 3).map((ann) => (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => {
                    onSelectAnnouncement(ann);
                    onClose();
                  }}
                  className={styles.resultItem}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Bell style={{ width: '1rem', height: '1rem', color: '#D40000', flexShrink: 0 }} />
                    <div>
                      <div className={styles.itemTitle}>{ann.title}</div>
                      <div className={styles.itemSub}>{ann.date}</div>
                    </div>
                  </div>
                  <ArrowRight style={{ width: '0.9rem', height: '0.9rem', color: '#a3a3a3' }} />
                </button>
              ))}
            </>
          )}

          {matchedEvents.length === 0 && matchedNotices.length === 0 && (
            <div className={styles.empty}>No matching events or notices found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
