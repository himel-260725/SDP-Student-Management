import React from 'react';
import { Flame } from 'lucide-react';
import styles from './NoticeTicker.module.css';

export function NoticeTicker({ announcements, onSelectNotice }) {
  if (!announcements || announcements.length === 0) return null;

  return (
    <div className={styles.bar}>
      <div className={styles.inner}>
        <div className={styles.badgeWrap}>
          <span className={styles.officialBadge}>
            <Flame style={{ width: '0.75rem', height: '0.75rem', color: '#fcd34d' }} />
            <span>Official Notice</span>
          </span>
        </div>

        <div className={`${styles.scroller} no-scrollbar`}>
          {announcements.slice(0, 4).map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNotice(item)}
              className={styles.itemBtn}
            >
              {item.priority === 'urgent' && <span className={styles.urgentTag}>Urgent</span>}
              <span className={styles.itemTitle}>{item.title}</span>
              {idx < Math.min(announcements.length, 4) - 1 && (
                <span className={styles.separator} aria-hidden="true">
                  ·
                </span>
              )}
            </button>
          ))}
        </div>

        <div className={styles.updatedWrap}>
          <span className={styles.updatedText}>Updated Today</span>
        </div>
      </div>
    </div>
  );
}
