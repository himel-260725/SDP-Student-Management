import React from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, Printer, X } from 'lucide-react';
import styles from './EventTicketModal.module.css';

export function EventTicketModal({ event, registration, onClose }) {
  if (!event || !registration) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          className={styles.closeBtn}
          aria-label="Close Digital Pass"
        >
          <X style={{ width: '1rem', height: '1rem' }} />
        </button>

        <div className={styles.header}>
          <div className={styles.logoCircle}>
            <img
              src="/city-university-logo.jpg"
              alt="City University Logo"
              className={styles.logoImg}
            />
          </div>
          <div className={styles.confirmedRow}>
            <CheckCircle2 style={{ width: '0.95rem', height: '0.95rem' }} />
            <span>
              {registration.status === 'pending' ? 'Registration Recorded' : 'Registration Confirmed'}
            </span>
          </div>
          <h3 className={styles.title}>{event.title}</h3>
          <p className={styles.subtitle}>Official City University Event Delegate Pass</p>
        </div>

        <div className={styles.body}>
          <div className={styles.codeBox}>
            <div>
              <span className={styles.codeLabel}>Digital Pass Code</span>
              <p className={styles.codeValue}>{registration.ticketCode}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={styles.codeLabel}>Seat Status</span>
              <p className={styles.statusValue}>
                {registration.status === 'pending' ? 'Pending Verification' : 'Reserved & Confirmed'}
              </p>
            </div>
          </div>

          <div className={styles.grid}>
            <div className={styles.cell}>
              <span className={styles.cellLabel}>Attendee Name</span>
              <span className={styles.cellVal}>{registration.userName}</span>
            </div>
            <div className={styles.cell}>
              <span className={styles.cellLabel}>Student ID</span>
              <span className={`${styles.cellVal} font-mono`}>{registration.studentId}</span>
            </div>
            <div className={styles.cell}>
              <span className={styles.cellLabel}>Event Date</span>
              <span className={styles.cellVal}>
                <Calendar style={{ width: '0.85rem', height: '0.85rem', color: '#D40000' }} />
                <span>{event.date}</span>
              </span>
            </div>
            <div className={styles.cell}>
              <span className={styles.cellLabel}>Time</span>
              <span className={styles.cellVal}>
                <Clock style={{ width: '0.85rem', height: '0.85rem', color: '#D40000' }} />
                <span>{event.time}</span>
              </span>
            </div>
            <div className={`${styles.cell} ${styles.venueCell}`}>
              <span className={styles.cellLabel}>Venue</span>
              <span className={styles.cellVal}>
                <MapPin style={{ width: '0.85rem', height: '0.85rem', color: '#D40000', flexShrink: 0 }} />
                <span>{event.venue}</span>
              </span>
            </div>
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              onClick={() => window.print()}
              className={styles.printBtn}
            >
              <Printer style={{ width: '0.95rem', height: '0.95rem' }} />
              <span>Print Digital Pass</span>
            </button>
            <button type="button" onClick={onClose} className={styles.doneBtn}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
