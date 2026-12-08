import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CalendarDays,
  LayoutGrid,
  X,
  Info
} from 'lucide-react';
import { formatEventDateParts, getClubLabel } from '../utils.js';
import styles from './EventsPage.module.css';

export function EventsPage({
  events,
  viewMode: controlledViewMode,
  setViewMode: setControlledViewMode,
  selectedEventForModal,
  setSelectedEventForModal
}) {
  const [internalViewMode, setInternalViewMode] = useState('grid');
  const viewMode = controlledViewMode ?? internalViewMode;
  const setViewMode = setControlledViewMode ?? setInternalViewMode;
  const [activeEvent, setActiveEvent] = useState(null);

  useEffect(() => {
    if (selectedEventForModal) {
      setActiveEvent(selectedEventForModal);
      setSelectedEventForModal(null);
    }
  }, [selectedEventForModal, setSelectedEventForModal]);

  const eventList = events || [];

  const handleOpenModal = (evt) => {
    setActiveEvent(evt);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>Official University Events Calendar</span>
          <h1 className={styles.title}>Campus Events &amp; Activities</h1>
          <p className={styles.subtitle}>
            Central schedule of all hackathons, technology workshops, cultural evenings, sports
            championships, and campus expeditions across City University clubs and specialized wings.
          </p>
        </div>

        <div className={styles.viewSwitcher}>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
          >
            <LayoutGrid style={{ width: '0.875rem', height: '0.875rem' }} />
            <span>Card Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`${styles.viewBtn} ${viewMode === 'calendar' ? styles.viewBtnActive : ''}`}
          >
            <CalendarDays style={{ width: '0.875rem', height: '0.875rem' }} />
            <span>Schedule View</span>
          </button>
        </div>
      </div>

      {eventList.length === 0 ? (
        <div className={styles.emptyState}>
          No campus events are currently scheduled.
        </div>
      ) : viewMode === 'grid' ? (
        <div className={styles.eventsGrid}>
          {eventList.map((evt) => (
            <div key={evt.id} className={styles.card}>
              <div>
                <div className={styles.bannerBox}>
                  <img
                    src={evt.bannerUrl || '/images/programming.jpg'}
                    alt={evt.title}
                    className={styles.bannerImg}
                  />
                  <div className={styles.bannerScrim} />
                  <div className={styles.bannerTop}>
                    <span className={styles.catTag}>
                      {evt.wingSlug ? `${evt.wingSlug.replace('_', ' ').toUpperCase()} WING` : evt.category}
                    </span>
                    <span className={styles.statusTag}>
                      {evt.isFeatured ? 'Featured · ' : ''}
                      {evt.status}
                    </span>
                  </div>
                  <div className={styles.bannerBottom}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar style={{ width: '0.85rem', height: '0.85rem' }} />
                      {evt.date}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Clock style={{ width: '0.85rem', height: '0.85rem' }} />
                      {evt.time}
                    </span>
                  </div>
                </div>

                <div className={styles.cardBody}>
                  <div>
                    <span className={styles.cardKicker}>
                      {evt.kicker || getClubLabel(evt.clubId)}
                    </span>
                    <h3 className={`${styles.cardTitle} line-clamp-2`}>{evt.title}</h3>
                  </div>

                  <p className={`${styles.cardDesc} line-clamp-3`}>{evt.description}</p>

                  <div className={styles.metaLine}>
                    <MapPin style={{ width: '0.875rem', height: '0.875rem', color: '#D40000', flexShrink: 0 }} />
                    <span className="line-clamp-1">{evt.venue}</span>
                  </div>
                </div>
              </div>

              <div className={styles.cardFooter}>
                <button
                  type="button"
                  onClick={() => handleOpenModal(evt)}
                  className="cuec-btn cuec-btn-primary"
                  style={{ width: '100%' }}
                >
                  <Info style={{ width: '0.95rem', height: '0.95rem' }} />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.calendarCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>
              CUEC Academic Trimester Event Schedule
            </h3>
            <span className="font-mono" style={{ fontSize: '0.75rem', color: '#737373' }}>
              {eventList.length} Events Listed
            </span>
          </div>

          {eventList.map((evt) => {
            const { day, month } = formatEventDateParts(evt.date);
            return (
              <div key={evt.id} className={styles.calendarRow}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div className={styles.calDateBox}>
                    <span style={{ fontSize: '10px', fontWeight: 800 }}>{month}</span>
                    <span style={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1 }}>{day}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D40000' }}>
                      {evt.wingSlug.replace('_', ' ').toUpperCase()} · {evt.time}
                    </div>
                    <h4 style={{ fontWeight: 800, fontSize: '1rem', marginTop: '0.15rem' }}>
                      {evt.title}
                    </h4>
                    <div style={{ fontSize: '0.75rem', color: '#737373', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span>{evt.venue}</span>
                      <span className="font-mono">{evt.capacity} Seats Capacity</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => handleOpenModal(evt)}
                    className="cuec-btn cuec-btn-primary"
                  >
                    <Info style={{ width: '0.9rem', height: '0.9rem' }} />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeEvent && (
        <div className={styles.modalBackdrop} onClick={() => setActiveEvent(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHero}>
              <img
                src={activeEvent.bannerUrl || '/images/programming.jpg'}
                alt={activeEvent.title}
                className={styles.modalHeroImg}
              />
              <div className={styles.modalHeroScrim} />
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                className={styles.modalCloseBtn}
                aria-label="Close event modal"
              >
                <X style={{ width: '1rem', height: '1rem' }} />
              </button>
              <div className={styles.modalHeroText}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#fde68a' }}>
                  {activeEvent.category.toUpperCase()} · {activeEvent.wingSlug.replace('_', ' ').toUpperCase()}
                </div>
                <h3 className={styles.modalTitle}>{activeEvent.title}</h3>
                <div className={styles.modalMeta}>
                  <span>{activeEvent.date}</span>
                  <span>{activeEvent.time}</span>
                  <span>{activeEvent.venue}</span>
                </div>
              </div>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.detailBox}>
                {activeEvent.fullDetails || activeEvent.description}
              </div>

              <div className={styles.logisticsGrid}>
                <div className={styles.logisticsCell}>
                  <div style={{ fontSize: '11px', color: '#737373', fontWeight: 700 }}>
                    Date &amp; Time
                  </div>
                  <div style={{ fontWeight: 800, marginTop: '0.15rem' }}>
                    {activeEvent.date} · {activeEvent.time}
                  </div>
                </div>
                <div className={styles.logisticsCell}>
                  <div style={{ fontSize: '11px', color: '#737373', fontWeight: 700 }}>
                    Venue &amp; Capacity
                  </div>
                  <div style={{ fontWeight: 800, marginTop: '0.15rem' }}>
                    {activeEvent.venue} ({activeEvent.capacity} Seats)
                  </div>
                </div>
              </div>

              {activeEvent.chiefGuests && activeEvent.chiefGuests.length > 0 && (
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#737373', marginBottom: '0.35rem' }}>
                    Honorable Guests &amp; Mentors
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {activeEvent.chiefGuests.map((guest, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          padding: '0.3rem 0.65rem',
                          borderRadius: '0.5rem',
                          border: '1px solid #e5e5e5'
                        }}
                      >
                        {guest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setActiveEvent(null)}
                  className="cuec-btn cuec-btn-primary"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
