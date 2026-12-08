import React from 'react';
import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react';
import { useAuth } from '../auth.js';
import styles from './Footer.module.css';

export function Footer({ setActiveTab, onViewCalendar }) {
  const { user } = useAuth();
  const isStudent = user?.role === 'user';

  const navigateTo = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.topBanner}>
        <div className={styles.topBannerInner}>
          <div className={styles.brandLockup}>
            <div className={styles.crestCircle}>
              <img
                src="/city-university-logo.jpg"
                alt="City University Crest"
                className={styles.crestImg}
              />
            </div>
            <div>
              <div className={styles.bannerTitleRow}>
                <span>City University Events &amp; Clubs (CUEC)</span>
                <a
                  href="https://cityuniversity.ac.bd/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Visit City University Official Website"
                >
                  <ExternalLink style={{ width: '0.95rem', height: '0.95rem' }} />
                </a>
              </div>
              <p className={styles.tagline}>...creating a culture of excellence</p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => {
                if (onViewCalendar) {
                  onViewCalendar();
                } else {
                  navigateTo('events');
                }
              }}
              className={styles.calendarBtn}
            >
              View Events Calendar
            </button>
          </div>
        </div>
      </div>

      <div className={styles.mainSection}>
        <div className={styles.grid}>
          <div>
            <h4 className={styles.colHeading}>ABOUT CUEC</h4>
            <p className={styles.aboutDesc}>
              The central portal coordinating campus events, student registrations, digital passes,
              and club wings at City University.
            </p>
            <div className={styles.contactList}>
              <div className={styles.contactItem}>
                <MapPin style={{ width: '0.95rem', height: '0.95rem', color: '#D40000', flexShrink: 0 }} />
                <span>Permanent Campus, Khagan, Birulia, Savar, Dhaka</span>
              </div>
              <div className={styles.contactItem}>
                <Phone style={{ width: '0.95rem', height: '0.95rem', color: '#D40000', flexShrink: 0 }} />
                <span>+880 2-9876543 (Ext. 201/305)</span>
              </div>
              <div className={styles.contactItem}>
                <Mail style={{ width: '0.95rem', height: '0.95rem', color: '#D40000', flexShrink: 0 }} />
                <span>events.club@cityuniversity.edu</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className={styles.colHeading}>1. COMPUTER CLUB</h4>
            <ul className={styles.linkList}>
              <li>
                <button type="button" onClick={() => navigateTo('clubs')} className={styles.linkBtn}>
                  <strong>Programming Club:</strong> ICPC, Hackathons &amp; Web Dev
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('clubs')} className={styles.linkBtn}>
                  <strong>Cyber Security Club:</strong> CTFs &amp; Network Defense
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('clubs')} className={styles.linkBtn}>
                  <strong>Research Club:</strong> AI, ML &amp; Academic Symposiums
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className={styles.colHeading}>2. EVENTS &amp; CLUBS</h4>
            <ul className={styles.linkList}>
              <li>
                <button type="button" onClick={() => navigateTo('clubs')} className={styles.linkBtn}>
                  <strong>Sports Club:</strong> CPCL Cricket, Football &amp; Athletics
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('clubs')} className={styles.linkBtn}>
                  <strong>Cultural Club:</strong> Music, Drama &amp; Annual Festivals
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('clubs')} className={styles.linkBtn}>
                  <strong>Tour &amp; Picnic Club:</strong> Sajek &amp; Campus Expeditions
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className={styles.colHeading}>QUICK LINKS</h4>
            <ul className={styles.linkList}>
              <li>
                <button type="button" onClick={() => navigateTo('clubs')} className={styles.linkBtn}>
                  Clubs Directory &amp; Membership
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('events')} className={styles.linkBtn}>
                  Upcoming Events &amp; Passes
                </button>
              </li>
              {isStudent && (
                <li>
                  <button type="button" onClick={() => navigateTo('student-dashboard')} className={styles.linkBtn}>
                    Student Dashboard
                  </button>
                </li>
              )}
              <li>
                <button type="button" onClick={() => navigateTo('announcements')} className={styles.linkBtn}>
                  Official Circulars &amp; Notices
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('contact')} className={styles.linkBtn}>
                  Campus Directory &amp; Contact
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className={styles.bottomBar}>
        &copy; 2026 City University Events &amp; Clubs (CUEC) · Official Events &amp; Club Portal
      </div>
    </footer>
  );
}
