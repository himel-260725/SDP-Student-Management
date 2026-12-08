import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, ExternalLink, ArrowUpRight } from 'lucide-react';
import { WingIcon } from '../components/WingIcon.jsx';
import { formatEventDateParts } from '../utils.js';
import styles from './HomePage.module.css';

const CAMPUS_SLIDES = [
  {
    url: '/assets/aistudio/1613373427632_b0f44fb6.jpg',
    title: 'City University Permanent Campus',
    subtitle: 'Khagan, Birulia, Savar · Lush academic quad & campus facilities',
    tag: 'Academic Campus'
  },
  {
    url: '/assets/aistudio/Cityuniversitynight_8d1ad3d9.png',
    title: 'Campus Life at Night',
    subtitle: 'Illuminated campus architecture & vibrant university environment',
    tag: 'Campus Night View'
  },
  {
    url: '/assets/aistudio/images__1__66268473.jpg',
    title: 'Top Ranking Private University',
    subtitle: 'Fostering excellence across technology, cultural & sports wings',
    tag: 'Academic Excellence'
  }
];

export function HomePage({ clubs, events, setActiveTab, onViewCalendar, onSelectEvent, onSelectWing }) {
  const [selectedClubTab, setSelectedClubTab] = useState('all');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSliderHovered, setIsSliderHovered] = useState(false);

  useEffect(() => {
    if (isSliderHovered) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAMPUS_SLIDES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [isSliderHovered]);

  const allWings = (clubs || [])
    .flatMap((c) => c.wings || [])
    .filter((wing) => wing.clubId === 'events_and_clubs');
  const filteredWings =
    selectedClubTab === 'computer_club'
      ? []
      : allWings.filter(
          (wing) => selectedClubTab === 'all' || wing.clubId === selectedClubTab
        );

  const featuredEvents = (events || [])
    .filter((e) => e.isFeatured)
    .slice(0, 3);
  const displayEvents = featuredEvents.length > 0 ? featuredEvents : (events || []).slice(0, 3);

  const scrollToSection = (id, fallbackTab) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      setActiveTab(fallbackTab);
    }
  };

  const handleExploreClub = (wing) => {
    if (onSelectWing) {
      onSelectWing(wing);
    } else {
      setActiveTab('clubs');
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <div className={styles.heroGrid}>
            <div className={styles.heroLeft}>
              <a
                href="https://cityuniversity.ac.bd/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.kickerPill}
                title="Visit City University Official Website"
              >
                <span className={styles.crestWrap}>
                  <img
                    src="/city-university-logo.jpg"
                    alt="City University Crest"
                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '9999px' }}
                  />
                </span>
                <span className={styles.kickerText}>Your Campus, Your Community</span>
                <ExternalLink style={{ width: '0.8rem', height: '0.8rem', color: '#D40000' }} />
              </a>

              <div>
                <h1 className={styles.heroTitle}>
                  City University <br />
                  <span className={styles.heroTitleAccent}>Events &amp; Clubs</span>
                </h1>
              </div>

              <p className={styles.heroSubtitle}>
                Discover clubs, join the conversation, and make campus life unforgettable. There’s a
                place for every passion at City University.
              </p>

              <div className={styles.ctaRow}>
                <button
                  type="button"
                  onClick={() => scrollToSection('clubs-section', 'clubs')}
                  className={styles.primaryCta}
                >
                  <span>Explore clubs</span>
                  <ArrowUpRight style={{ width: '1rem', height: '1rem' }} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('events-section', 'events')}
                  className={styles.secondaryCta}
                >
                  <span>Upcoming events</span>
                </button>
              </div>

              <div className={styles.communityRow}>
                <div className={styles.avatarStack}>
                  <img src="/images/programming.jpg" alt="CUCC" className={styles.avatarBadge} />
                  <img src="/images/cultural.jpg" alt="Cultural" className={styles.avatarBadge} />
                  <img src="/images/sports_team.jpg" alt="Sports" className={styles.avatarBadge} />
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700 }}>
                    One campus. Many communities.
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#737373' }}>
                    Learn, lead, create, and connect across 6 specialized club wings.
                  </div>
                </div>
              </div>
            </div>

            <div
              className={styles.sliderWrap}
              onMouseEnter={() => setIsSliderHovered(true)}
              onMouseLeave={() => setIsSliderHovered(false)}
            >
              {CAMPUS_SLIDES.map((slide, idx) => (
                <img
                  key={slide.url}
                  src={slide.url}
                  alt={slide.title}
                  className={styles.slideImg}
                  style={{ opacity: idx === currentSlide ? 1 : 0 }}
                />
              ))}
              <div className={styles.slideScrim} />

              <button
                type="button"
                aria-label="Previous Slide"
                onClick={() =>
                  setCurrentSlide((prev) => (prev - 1 + CAMPUS_SLIDES.length) % CAMPUS_SLIDES.length)
                }
                className={styles.slideNavBtn}
                style={{ left: '1rem' }}
              >
                <ChevronLeft style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>

              <button
                type="button"
                aria-label="Next Slide"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % CAMPUS_SLIDES.length)}
                className={styles.slideNavBtn}
                style={{ right: '1rem' }}
              >
                <ChevronRight style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>

              <div className={styles.slideCaption}>
                <span className={styles.slideTag}>{CAMPUS_SLIDES[currentSlide].tag}</span>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {CAMPUS_SLIDES[currentSlide].title}
                </h3>
                <p style={{ fontSize: '0.78rem', color: '#e5e5e5', marginTop: '0.2rem' }}>
                  {CAMPUS_SLIDES[currentSlide].subtitle}
                </p>
                <div className={styles.dotsRow}>
                  {CAMPUS_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setCurrentSlide(idx)}
                      className={`${styles.dotBtn} ${idx === currentSlide ? styles.dotBtnActive : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="clubs-section" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionKicker}>Campus Communities</p>
              <h2 className={styles.sectionTitle}>
                Explore <span style={{ color: '#D40000' }}>6 Specialized Clubs</span>
              </h2>
            </div>
            <p className={styles.sectionDesc}>
              From competitive programming and cyber defense to cultural nights, sports leagues, and
              expeditions—find your wing and apply for membership.
            </p>
          </div>

          <div className={styles.filterPills}>
            {[
              { id: 'all', label: 'All clubs' },
              { id: 'computer_club', label: 'Computer Clubs' },
              { id: 'events_and_clubs', label: 'Events & Clubs' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedClubTab(tab.id)}
                className={`${styles.filterPill} ${
                  selectedClubTab === tab.id ? styles.filterPillActive : ''
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredWings.length > 0 && (
            <div className={styles.clubsGrid}>
              {filteredWings.map((wing) => (
                <div
                  key={wing.id}
                  onClick={() => handleExploreClub(wing)}
                  className={styles.clubCard}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    <div className={styles.iconBox}>
                      <WingIcon slug={wing.slug} size={24} />
                    </div>
                    <div>
                      <p className={styles.wingKicker}>{wing.kicker}</p>
                      <h3 className={styles.wingName}>{wing.name}</h3>
                    </div>
                    <p className={styles.wingDesc}>{wing.shortDesc}</p>
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#D40000',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <span>Explore wing &amp; join</span>
                    <ChevronRight style={{ width: '0.9rem', height: '0.9rem' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="events-section" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionKicker}>Save The Date</p>
              <h2 className={styles.sectionTitle}>
                What’s happening <span style={{ color: '#D40000' }}>next?</span>
              </h2>
            </div>
            <p className={styles.sectionDesc}>
              Get involved in workshops, competitions, celebrations, and experiences happening around
              campus.
            </p>
          </div>

          <div className={styles.eventsStack}>
            {displayEvents.map((evt) => {
              const { day, month } = formatEventDateParts(evt.date);
              return (
                <div key={evt.id} className={styles.eventRowCard}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div className={styles.dateBadge}>
                      <span style={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1 }}>
                        {day}
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: 800, marginTop: '0.2rem' }}>
                        {month}
                      </span>
                    </div>
                    <div>
                      <p className={styles.wingKicker}>
                        {evt.kicker || `${evt.category} · ${evt.wingSlug?.replace('_', ' ')}`}
                      </p>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.2rem' }}>
                        {evt.title}
                      </h3>
                      <p style={{ fontSize: '0.82rem', color: '#737373', marginTop: '0.2rem' }}>
                        {evt.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectEvent(evt)}
                    className={styles.viewEvtBtn}
                  >
                    <span>View Event</span>
                    <ArrowUpRight style={{ width: '0.9rem', height: '0.9rem' }} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className={styles.viewAllWrap}>
            <button
              type="button"
              onClick={() => {
                if (onViewCalendar) {
                  onViewCalendar();
                } else {
                  setActiveTab('events');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className={styles.viewAllBtn}
            >
              <span>View full semester calendar &amp; all events</span>
              <ChevronRight style={{ width: '1rem', height: '1rem' }} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
