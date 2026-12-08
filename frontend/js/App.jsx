import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './theme.js';
import { AuthProvider, useAuth } from './auth.js';
import { Navbar } from './components/Navbar.jsx';
import { NoticeTicker } from './components/NoticeTicker.jsx';
import { Footer } from './components/Footer.jsx';
import { MobileBottomNav } from './components/MobileBottomNav.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { SearchModal } from './components/SearchModal.jsx';
import { EventTicketModal } from './components/EventTicketModal.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ClubsPage } from './pages/ClubsPage.jsx';
import { EventsPage } from './pages/EventsPage.jsx';
import { GalleryPage } from './pages/GalleryPage.jsx';
import { AnnouncementsPage } from './pages/AnnouncementsPage.jsx';
import { AboutContactPage } from './pages/AboutContactPage.jsx';
import { StudentDashboard } from './pages/StudentDashboard.jsx';
import { api } from './api.js';
import {
  INITIAL_CLUBS,
  INITIAL_EVENTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_GALLERY
} from './seedDefaults.js';

function AppContent() {
  const { user } = useAuth();
  const isStudent = user?.role === 'user';
  const [activeTab, setActiveTab] = useState('home');
  const [clubs, setClubs] = useState(INITIAL_CLUBS);
  const [clubApplications, setClubApplications] = useState([]);
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [gallery, setGallery] = useState(INITIAL_GALLERY);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [selectedWing, setSelectedWing] = useState(null);
  const [selectedEventModal, setSelectedEventModal] = useState(null);
  const [selectedNoticeModal, setSelectedNoticeModal] = useState(null);
  const [activeTicket, setActiveTicket] = useState(null);
  const [eventsViewMode, setEventsViewMode] = useState('grid');

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadData = async () => {
    try {
      const [clubsRes, appsRes, eventsRes, annRes, galRes] = await Promise.all([
        api.getClubs().catch(() => ({ success: false })),
        api.getClubApplications().catch(() => ({ success: false })),
        api.getEvents().catch(() => ({ success: false })),
        api.getAnnouncements().catch(() => ({ success: false })),
        api.getGallery().catch(() => ({ success: false }))
      ]);
      if (clubsRes.success && clubsRes.clubs) setClubs(clubsRes.clubs);
      if (appsRes.success && Array.isArray(appsRes.applications)) {
        setClubApplications(appsRes.applications);
      }
      if (eventsRes.success && eventsRes.events) setEvents(eventsRes.events);
      if (annRes.success && annRes.announcements) setAnnouncements(annRes.announcements);
      if (galRes.success && galRes.gallery) setGallery(galRes.gallery);
    } catch {
      // Keep seeded fallback state
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    if (activeTab === 'student-dashboard' && !isStudent) {
      setActiveTab('home');
    }
  }, [activeTab, isStudent]);

  const handleEventRegistered = (updatedEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e)));
  };

  const handleOpenTicket = (event, registration) => {
    setActiveTicket({ event, registration });
  };

  const handleClubApplicationUpdated = (updatedApp, updatedClub) => {
    setClubApplications((prev) => prev.map((a) => (a.id === updatedApp.id ? updatedApp : a)));
    if (updatedClub) {
      setClubs((prev) => prev.map((c) => (c.id === updatedClub.id ? updatedClub : c)));
    }
  };

  return (
    <div className="cuec-app-shell">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAuthModal={() => setAuthModalOpen(true)}
        openSearchModal={() => setSearchModalOpen(true)}
      />

      <NoticeTicker
        announcements={announcements}
        onSelectNotice={(ann) => {
          setSelectedNoticeModal(ann);
          setActiveTab('announcements');
        }}
      />

      <main className="cuec-main-content">
        {activeTab === 'home' && (
          <HomePage
            clubs={clubs}
            events={events}
            setActiveTab={setActiveTab}
            onViewCalendar={() => {
              setEventsViewMode('calendar');
              setActiveTab('events');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectEvent={(evt) => {
              setSelectedEventModal(evt);
              setActiveTab('events');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectWing={(wing) => {
              setSelectedWing(wing);
              setActiveTab('clubs');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'clubs' && (
          <ClubsPage
            clubs={clubs}
            clubApplications={clubApplications}
            onApplicationAdded={(app) => setClubApplications((prev) => [app, ...prev])}
            onApplicationUpdated={handleClubApplicationUpdated}
            onRefreshData={loadData}
            selectedWing={selectedWing}
            setSelectedWing={setSelectedWing}
            openAuthModal={() => setAuthModalOpen(true)}
          />
        )}

        {activeTab === 'events' && (
          <EventsPage
            events={events}
            viewMode={eventsViewMode}
            setViewMode={setEventsViewMode}
            selectedEventForModal={selectedEventModal}
            setSelectedEventForModal={setSelectedEventModal}
            onEventRegistered={handleEventRegistered}
            onOpenTicket={handleOpenTicket}
          />
        )}

        {activeTab === 'gallery' && (
          <GalleryPage
            gallery={gallery}
            onPhotoLiked={(id, likes) =>
              setGallery((prev) => prev.map((g) => (g.id === id ? { ...g, likes } : g)))
            }
            onPhotoAdded={(item) => setGallery((prev) => [item, ...prev])}
            onPhotoDeleted={(id) => setGallery((prev) => prev.filter((g) => g.id !== id))}
          />
        )}

        {activeTab === 'announcements' && (
          <AnnouncementsPage
            announcements={announcements}
            selectedNoticeModal={selectedNoticeModal}
            onGoToEvents={() => setActiveTab('events')}
            onAnnouncementCreated={(ann) => setAnnouncements((prev) => [ann, ...prev])}
            onAnnouncementUpdated={(ann) =>
              setAnnouncements((prev) => prev.map((a) => (a.id === ann.id ? ann : a)))
            }
            onAnnouncementDeleted={(id) =>
              setAnnouncements((prev) => prev.filter((a) => a.id !== id))
            }
          />
        )}

        {activeTab === 'contact' && <AboutContactPage />}

        {activeTab === 'student-dashboard' && isStudent && (
          <StudentDashboard
            clubs={clubs}
            clubApplications={clubApplications}
            events={events}
            announcements={announcements}
            onApplicationAdded={(app) => setClubApplications((prev) => [app, ...prev])}
            onRefreshData={loadData}
            onSelectWing={(wing) => {
              setSelectedWing(wing);
              setActiveTab('clubs');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectEvent={(evt) => {
              setSelectedEventModal(evt);
              setActiveTab('events');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenTicket={handleOpenTicket}
            onGoToClubs={() => {
              setActiveTab('clubs');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToEvents={() => {
              setActiveTab('events');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            openAuthModal={() => setAuthModalOpen(true)}
          />
        )}
      </main>

      <Footer
        setActiveTab={setActiveTab}
        onViewCalendar={() => {
          setEventsViewMode('calendar');
          setActiveTab('events');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(loggedUser) => {
          if (loggedUser?.role === 'user') {
            setActiveTab('student-dashboard');
          } else if (activeTab === 'student-dashboard') {
            setActiveTab('clubs');
          }
        }}
      />

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        events={events}
        announcements={announcements}
        onSelectEvent={(evt) => {
          setSelectedEventModal(evt);
          setActiveTab('events');
        }}
        onSelectAnnouncement={(ann) => {
          setSelectedNoticeModal(ann);
          setActiveTab('announcements');
        }}
      />

      {activeTicket && (
        <EventTicketModal
          event={activeTicket.event}
          registration={activeTicket.registration}
          onClose={() => setActiveTicket(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
