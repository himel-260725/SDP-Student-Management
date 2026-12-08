import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Edit3,
  Trash2,
  Users,
  Check,
  X,
  Ticket,
  LayoutDashboard,
  Search,
  UserPlus,
  Lock,
  Shield,
  UserCheck,
  Bell,
  Image as ImageIcon,
  Pin,
  Upload
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { validateEventForm, validateNoticeForm, isValidImageUrl } from '../validation.js';
import { getClubLabel, getWingLabel, getSeatOccupancyPercent } from '../utils.js';
import styles from './AdminDashboard.module.css';

const WING_OPTIONS = [
  { slug: 'programming', label: 'Programming Club', clubId: 'computer_club', banner: '/images/programming.jpg' },
  { slug: 'cyber_security', label: 'Cyber Security Club', clubId: 'computer_club', banner: '/images/cyber_security.jpg' },
  { slug: 'research', label: 'Research Club', clubId: 'computer_club', banner: '/images/research.jpg' },
  { slug: 'sports', label: 'Sports Club', clubId: 'events_and_clubs', banner: '/images/sports_field.jpg' },
  { slug: 'cultural', label: 'Cultural Club', clubId: 'events_and_clubs', banner: '/images/cultural.jpg' },
  { slug: 'tour', label: 'Tour & Picnic Club', clubId: 'events_and_clubs', banner: '/images/tour.jpg' }
];

export function AdminDashboard({
  events = [],
  announcements = [],
  gallery = [],
  clubApplications = [],
  onRefreshData,
  onEventCreated,
  onEventUpdated,
  onEventDeleted,
  onClubApplicationUpdated,
  onClubApplicationDeleted,
  onAnnouncementCreated,
  onAnnouncementUpdated,
  onAnnouncementDeleted,
  onGalleryAdded,
  onGalleryDeleted,
  onOpenTicket,
  openAuthModal
}) {
  const { user, isEventController } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  // Event Create / Edit Modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [wingSlug, setWingSlug] = useState('cultural');
  const [category, setCategory] = useState('Workshop');
  const [date, setDate] = useState('2026-12-10');
  const [time, setTime] = useState('10:00 AM - 02:00 PM');
  const [venue, setVenue] = useState('Main University Auditorium');
  const [capacity, setCapacity] = useState('150');
  const [status, setStatus] = useState('upcoming');
  const [bannerUrl, setBannerUrl] = useState('/images/cultural.jpg');
  const [chiefGuests, setChiefGuests] = useState('');
  const [description, setDescription] = useState('');

  // Delete confirmation modal (events)
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Attendee Roster state
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || '');
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [addStudentModal, setAddStudentModal] = useState(false);
  const [stuName, setStuName] = useState('');
  const [stuId, setStuId] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuDept, setStuDept] = useState('Computer Science & Engineering');
  const [controllerApps, setControllerApps] = useState([]);

  // Club Member Requests filter state
  const [memberSearch, setMemberSearch] = useState('');
  const [memberStatusFilter, setMemberStatusFilter] = useState('all');
  const [memberWingFilter, setMemberWingFilter] = useState('all');

  // Notice Create / Edit Modal state
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [editingNoticeId, setEditingNoticeId] = useState(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticePriority, setNoticePriority] = useState('normal');
  const [noticeCategory, setNoticeCategory] = useState('Official Circular');
  const [noticeClubId, setNoticeClubId] = useState('all');
  const [noticeAttachment, setNoticeAttachment] = useState('');
  const [noticePinned, setNoticePinned] = useState(false);

  // Gallery Create Modal state
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galleryWingFilter, setGalleryWingFilter] = useState('all');
  const [galWing, setGalWing] = useState('sports');
  const [galTitle, setGalTitle] = useState('');
  const [galEventName, setGalEventName] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galUrl, setGalUrl] = useState('/images/sports_field.jpg');
  const [galFileData, setGalFileData] = useState('');

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  useEffect(() => {
    if (!isEventController) return;
    api
      .getControllerApplications()
      .then((res) => {
        if (res.success && Array.isArray(res.applications)) {
          setControllerApps(res.applications);
        }
      })
      .catch(() => {});
  }, [isEventController, activeTab]);

  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 4000);
    return () => clearTimeout(t);
  }, [statusMessage]);

  useEffect(() => {
    if (!errorMessage) return;
    const t = setTimeout(() => setErrorMessage(null), 4500);
    return () => clearTimeout(t);
  }, [errorMessage]);

  const totalEvents = events.length;
  const upcomingCount = events.filter((e) => e.status === 'upcoming').length;
  const totalRegistrations = events.reduce(
    (sum, evt) => sum + (Array.isArray(evt.registrations) ? evt.registrations.length : evt.registeredCount || 0),
    0
  );
  const totalCapacity = events.reduce((sum, evt) => sum + (evt.capacity || 0), 0);
  const fillPercent = getSeatOccupancyPercent(totalRegistrations, totalCapacity);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle('');
    setWingSlug('cultural');
    setCategory('Workshop');
    setDate('2026-12-10');
    setTime('10:00 AM - 02:00 PM');
    setVenue('Main University Auditorium');
    setCapacity('150');
    setStatus('upcoming');
    setBannerUrl('/images/cultural.jpg');
    setChiefGuests('');
    setDescription('');
    setEventModalOpen(true);
  };

  const openEditModal = (evt) => {
    setEditingId(evt.id);
    setTitle(evt.title);
    setWingSlug(evt.wingSlug || 'cultural');
    setCategory(evt.category || 'Workshop');
    setDate(evt.date || '2026-12-10');
    setTime(evt.time || '10:00 AM');
    setVenue(evt.venue || '');
    setCapacity(String(evt.capacity || 100));
    setStatus(evt.status || 'upcoming');
    setBannerUrl(evt.bannerUrl || '/images/cultural.jpg');
    setChiefGuests((evt.chiefGuests || []).join(', '));
    setDescription(evt.description || '');
    setEventModalOpen(true);
  };

  const handleWingChange = (nextSlug) => {
    setWingSlug(nextSlug);
    if (!editingId) {
      const preset = WING_OPTIONS.find((w) => w.slug === nextSlug);
      if (preset) setBannerUrl(preset.banner);
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    const validationError = validateEventForm({ title, date, venue, capacity });
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    if (bannerUrl.trim() && !isValidImageUrl(bannerUrl.trim())) {
      setErrorMessage('Please provide a valid image path or URL.');
      return;
    }

    const wingMeta = WING_OPTIONS.find((w) => w.slug === wingSlug);
    const payload = {
      title: title.trim(),
      clubId: wingMeta?.clubId || 'events_and_clubs',
      wingSlug,
      category,
      date,
      time: time.trim() || '10:00 AM',
      venue: venue.trim(),
      capacity: Number(capacity) || 100,
      status,
      bannerUrl: bannerUrl.trim() || wingMeta?.banner || '/images/cultural.jpg',
      chiefGuests: chiefGuests
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean),
      description: description.trim() || `${title.trim()} organized at ${venue.trim()}`
    };

    setBusy(true);
    try {
      if (editingId) {
        const res = await api.updateEvent(editingId, payload);
        if (res.success && res.event) {
          onEventUpdated?.(res.event);
          setStatusMessage(`Updated event "${res.event.title}".`);
        }
      } else {
        const res = await api.createEvent(payload);
        if (res.success && res.event) {
          onEventCreated?.(res.event);
          setSelectedEventId(res.event.id);
          setStatusMessage(`Published new event "${res.event.title}".`);
        }
      }
      setEventModalOpen(false);
      onRefreshData?.();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save event.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await api.deleteEvent(deleteTarget.id);
      if (res.success) {
        onEventDeleted?.(deleteTarget.id);
        setStatusMessage(`Removed event "${deleteTarget.title}".`);
        onRefreshData?.();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete event.');
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0] || null;
  const attendees = (selectedEvent?.registrations || []).filter((r) => {
    if (!attendeeSearch.trim()) return true;
    const q = attendeeSearch.trim().toLowerCase();
    return (
      r.userName.toLowerCase().includes(q) ||
      r.studentId.toLowerCase().includes(q) ||
      r.ticketCode.toLowerCase().includes(q)
    );
  });

  const handleApproveReg = async (regId) => {
    if (!selectedEvent) return;
    try {
      const res = await api.approveRegistration(selectedEvent.id, regId);
      if (res.success && res.event) {
        onEventUpdated?.(res.event);
        setStatusMessage(res.message || 'Registration approved.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not approve registration.');
    }
  };

  const handleRejectReg = async (regId) => {
    if (!selectedEvent) return;
    try {
      const res = await api.rejectRegistration(selectedEvent.id, regId);
      if (res.success && res.event) {
        onEventUpdated?.(res.event);
        setStatusMessage(res.message || 'Registration marked as rejected.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not reject registration.');
    }
  };

  const handleDeleteReg = async (regId) => {
    if (!selectedEvent) return;
    try {
      const res = await api.deleteRegistration(selectedEvent.id, regId);
      if (res.success && res.event) {
        onEventUpdated?.(res.event);
        setStatusMessage('Registration record removed.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not remove registration.');
    }
  };

  const handleManualAddStudent = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setBusy(true);
    try {
      const res = await api.approveRegistration(selectedEvent.id, null, {
        userName: stuName.trim(),
        studentId: stuId.trim(),
        email: stuEmail.trim(),
        department: stuDept
      });
      if (res.success && res.event) {
        onEventUpdated?.(res.event);
        setStatusMessage(res.message || 'Student added & pass issued.');
        setAddStudentModal(false);
        setStuName('');
        setStuId('');
        setStuEmail('');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to add student.');
    } finally {
      setBusy(false);
    }
  };

  const handleReviewControllerApp = async (appId, decision) => {
    try {
      const res = await api.reviewControllerApplication(appId, decision);
      if (res.success && res.application) {
        setControllerApps((prev) =>
          prev.map((a) => (a.id === appId ? res.application : a))
        );
        setStatusMessage(res.message || `Application ${decision}.`);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not update controller application.');
    }
  };

  // Club Member Requests handlers
  const handleApproveClubMember = async (appId) => {
    setBusy(true);
    try {
      const res = await api.approveClubApplication(appId);
      if (res.success && res.application) {
        onClubApplicationUpdated?.(res.application, res.club);
        setStatusMessage(res.message || 'Club membership request approved.');
        onRefreshData?.();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not approve club request.');
    } finally {
      setBusy(false);
    }
  };

  const handleRejectClubMember = async (appId) => {
    setBusy(true);
    try {
      const res = await api.rejectClubApplication(appId);
      if (res.success && res.application) {
        onClubApplicationUpdated?.(res.application);
        setStatusMessage(res.message || 'Club membership request rejected.');
        onRefreshData?.();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not reject club request.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteClubMember = async (appId) => {
    setBusy(true);
    try {
      const res = await api.deleteClubApplication(appId);
      if (res.success) {
        onClubApplicationDeleted?.(appId);
        setStatusMessage('Club membership record removed.');
        onRefreshData?.();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not delete club request.');
    } finally {
      setBusy(false);
    }
  };

  // Notice Board handlers
  const openCreateNoticeModal = () => {
    setEditingNoticeId(null);
    setNoticeTitle('');
    setNoticeContent('');
    setNoticePriority('normal');
    setNoticeCategory('Official Circular');
    setNoticeClubId('all');
    setNoticeAttachment('');
    setNoticePinned(false);
    setNoticeModalOpen(true);
  };

  const openEditNoticeModal = (ann) => {
    setEditingNoticeId(ann.id);
    setNoticeTitle(ann.title || '');
    setNoticeContent(ann.content || '');
    setNoticePriority(ann.priority || 'normal');
    setNoticeCategory(ann.category || 'Official Circular');
    setNoticeClubId(ann.clubId || 'all');
    setNoticeAttachment(ann.attachmentName || '');
    setNoticePinned(Boolean(ann.pinned));
    setNoticeModalOpen(true);
  };

  const handleSaveNotice = async (e) => {
    e.preventDefault();
    const err = validateNoticeForm({ title: noticeTitle, content: noticeContent });
    if (err) {
      setErrorMessage(err);
      return;
    }

    setBusy(true);
    const payload = {
      title: noticeTitle.trim(),
      content: noticeContent.trim(),
      priority: noticePriority,
      category: noticeCategory.trim() || 'Official Circular',
      clubId: noticeClubId,
      attachmentName: noticeAttachment.trim(),
      pinned: noticePinned,
      authorName: user?.name || 'CUEC Event Directorate'
    };

    try {
      if (editingNoticeId) {
        const res = await api.updateAnnouncement(editingNoticeId, payload);
        if (res.success && res.announcement) {
          onAnnouncementUpdated?.(res.announcement);
          setStatusMessage(`Updated notice "${res.announcement.title}".`);
        }
      } else {
        const res = await api.createAnnouncement(payload);
        if (res.success && res.announcement) {
          onAnnouncementCreated?.(res.announcement);
          setStatusMessage(`Published notice "${res.announcement.title}".`);
        }
      }
      setNoticeModalOpen(false);
      onRefreshData?.();
    } catch (apiErr) {
      setErrorMessage(apiErr.message || 'Could not save notice.');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePinNotice = async (ann) => {
    try {
      const res = await api.updateAnnouncement(ann.id, { pinned: !ann.pinned });
      if (res.success && res.announcement) {
        onAnnouncementUpdated?.(res.announcement);
        setStatusMessage(res.announcement.pinned ? 'Notice pinned to top.' : 'Notice unpinned.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not update pin state.');
    }
  };

  const handleDeleteNotice = async (ann) => {
    setBusy(true);
    try {
      const res = await api.deleteAnnouncement(ann.id);
      if (res.success) {
        onAnnouncementDeleted?.(ann.id);
        setStatusMessage(`Deleted notice "${ann.title}".`);
        onRefreshData?.();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not delete notice.');
    } finally {
      setBusy(false);
    }
  };

  // Gallery Post handlers
  const handleGalFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setGalFileData(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateGalleryPost = async (e) => {
    e.preventDefault();
    const imgSource = galFileData || galUrl.trim();
    if (!imgSource || !isValidImageUrl(imgSource)) {
      setErrorMessage('Please select an image file or provide a valid image path/URL.');
      return;
    }

    const wingMeta = WING_OPTIONS.find((w) => w.slug === galWing);
    setBusy(true);
    try {
      const res = await api.createGalleryItem({
        title: galTitle.trim() || `${wingMeta?.label || 'Campus'} Highlight`,
        imageUrl: imgSource,
        clubId: wingMeta?.clubId || 'events_and_clubs',
        wingSlug: galWing,
        eventName: galEventName.trim() || wingMeta?.label || 'Campus Event',
        caption: galCaption.trim() || 'Published from Event Management Dashboard'
      });
      if (res.success && res.item) {
        onGalleryAdded?.(res.item);
        setStatusMessage(`Published photo "${res.item.title}" to gallery.`);
        setGalleryModalOpen(false);
        setGalTitle('');
        setGalEventName('');
        setGalCaption('');
        setGalFileData('');
        onRefreshData?.();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not publish gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGalleryPost = async (item) => {
    setBusy(true);
    try {
      const res = await api.deleteGalleryItem(item.id);
      if (res.success) {
        onGalleryDeleted?.(item.id);
        setStatusMessage(`Deleted photo "${item.title}" from gallery.`);
        onRefreshData?.();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not delete gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  const pendingControllerCount = controllerApps.filter((a) => a.status === 'pending').length;
  const pendingMemberCount = clubApplications.filter((a) => a.status === 'pending').length;

  const filteredClubApps = clubApplications.filter((app) => {
    if (memberStatusFilter !== 'all' && app.status !== memberStatusFilter) return false;
    if (memberWingFilter !== 'all' && app.targetWing !== memberWingFilter) return false;
    if (memberSearch.trim()) {
      const q = memberSearch.trim().toLowerCase();
      return (
        app.applicantName?.toLowerCase().includes(q) ||
        app.studentId?.toLowerCase().includes(q) ||
        app.applicantEmail?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredGallery = gallery.filter(
    (g) => galleryWingFilter === 'all' || g.wingSlug === galleryWingFilter
  );

  if (!isEventController) {
    return (
      <div className={styles.page}>
        <div className={styles.noticeCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: '#D40000' }}>
            <Lock style={{ width: '1.1rem', height: '1.1rem' }} />
            <span>Event Controller Access Required</span>
          </div>
          <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
            You are currently browsing as{' '}
            <strong>{user ? `${user.name} (${user.role})` : 'a Guest'}</strong>. Only Event
            Controllers can access the Controller Dashboard to manage events, approve club member
            requests, and publish or delete notices and gallery posts.
          </p>
          <button type="button" onClick={openAuthModal} className="cuec-btn cuec-btn-primary">
            Sign In as Event Controller
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>CUEC Event Operations Center</span>
          <h1 className={styles.title}>Controller Dashboard</h1>
          <p className={styles.subtitle}>
            Approve club member requests, publish or delete events, official notices, and gallery
            photos across all City University wings.
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="cuec-btn cuec-btn-primary">
          <Plus style={{ width: '1rem', height: '1rem' }} />
          <span>Publish New Event</span>
        </button>
      </div>

      {statusMessage && (
        <div className={`${styles.toast} ${styles.toastSuccess}`}>
          <span>{statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage(null)}>
            <X style={{ width: '0.9rem', height: '0.9rem' }} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className={`${styles.toast} ${styles.toastError}`}>
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setErrorMessage(null)}>
            <X style={{ width: '0.9rem', height: '0.9rem' }} />
          </button>
        </div>
      )}

      <div className={styles.tabsBar}>
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.tabBtnActive : ''}`}
        >
          <LayoutDashboard style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Overview</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('memberships')}
          className={`${styles.tabBtn} ${activeTab === 'memberships' ? styles.tabBtnActive : ''}`}
        >
          <UserCheck style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>
            Club Member Requests{pendingMemberCount > 0 ? ` (${pendingMemberCount})` : ''}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('events')}
          className={`${styles.tabBtn} ${activeTab === 'events' ? styles.tabBtnActive : ''}`}
        >
          <Calendar style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Events ({totalEvents})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('notices')}
          className={`${styles.tabBtn} ${activeTab === 'notices' ? styles.tabBtnActive : ''}`}
        >
          <Bell style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Notices ({announcements.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gallery')}
          className={`${styles.tabBtn} ${activeTab === 'gallery' ? styles.tabBtnActive : ''}`}
        >
          <ImageIcon style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Gallery ({gallery.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('roster')}
          className={`${styles.tabBtn} ${activeTab === 'roster' ? styles.tabBtnActive : ''}`}
        >
          <Users style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Event Roster</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('controllers')}
          className={`${styles.tabBtn} ${activeTab === 'controllers' ? styles.tabBtnActive : ''}`}
        >
          <Shield style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>
            Controllers{pendingControllerCount > 0 ? ` (${pendingControllerCount})` : ''}
          </span>
        </button>
      </div>

      {activeTab === 'overview' && (
        <>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Total Published Events</div>
              <div className={styles.statValue}>{totalEvents}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Pending Club Requests</div>
              <div className={styles.statValue}>{pendingMemberCount}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Registered Attendees</div>
              <div className={styles.statValue}>{totalRegistrations}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Seat Fill Rate ({upcomingCount} upcoming)</div>
              <div className={styles.statValue}>{fillPercent}%</div>
            </div>
          </div>

          <div className={styles.panelCard}>
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Upcoming Campus Events</h2>
              <button
                type="button"
                onClick={() => setActiveTab('events')}
                className={styles.iconActionBtn}
              >
                Manage All Events
              </button>
            </div>
            <div className={styles.eventList}>
              {events.map((evt) => (
                <div key={evt.id} className={styles.eventRow}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img
                      src={evt.bannerUrl || '/images/programming.jpg'}
                      alt={evt.title}
                      className={styles.eventThumb}
                    />
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#D40000' }}>
                        {getClubLabel(evt.clubId)} · {getWingLabel(evt.wingSlug)}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{evt.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#737373' }}>
                        {evt.date} · {evt.time} · {evt.venue} ·{' '}
                        <span className="font-mono">
                          {evt.registeredCount || 0}/{evt.capacity} seats
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEventId(evt.id);
                        setActiveTab('roster');
                      }}
                      className={styles.iconActionBtn}
                    >
                      <Users style={{ width: '0.85rem', height: '0.85rem' }} />
                      <span>Roster ({(evt.registrations || []).length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(evt)}
                      className={styles.iconActionBtn}
                    >
                      <Edit3 style={{ width: '0.85rem', height: '0.85rem' }} />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'memberships' && (
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                Student Club Membership Requests ({filteredClubApps.length})
              </h2>
              <p style={{ fontSize: '0.75rem', color: '#737373', marginTop: '0.15rem' }}>
                Approve or reject student requests to join Computer Club &amp; Events &amp; Clubs wings.
              </p>
            </div>
          </div>

          <div className={styles.rosterControls}>
            <div style={{ position: 'relative' }}>
              <Search
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '0.9rem',
                  height: '0.9rem',
                  color: '#a3a3a3'
                }}
              />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search student name, ID, or email..."
                className="cuec-input"
                style={{ paddingLeft: '2.1rem' }}
              />
            </div>

            <select
              value={memberWingFilter}
              onChange={(e) => setMemberWingFilter(e.target.value)}
              className="cuec-select"
              aria-label="Filter Member Requests by Wing"
            >
              <option value="all">All Club Wings</option>
              {WING_OPTIONS.map((w) => (
                <option key={w.slug} value={w.slug}>
                  {w.label}
                </option>
              ))}
            </select>

            <select
              value={memberStatusFilter}
              onChange={(e) => setMemberStatusFilter(e.target.value)}
              className="cuec-select"
              aria-label="Filter Member Requests by Status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending ({pendingMemberCount})</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>ID &amp; Department</th>
                  <th>Target Wing</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClubApps.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem', color: '#737373' }}>
                      No club membership requests match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredClubApps.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{app.applicantName}</div>
                        <div style={{ fontSize: '11px', color: '#737373' }}>{app.applicantEmail}</div>
                        {app.statementOfIntent && (
                          <div style={{ fontSize: '11px', color: '#737373', marginTop: '0.2rem' }}>
                            &ldquo;{app.statementOfIntent}&rdquo;
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="font-mono">{app.studentId}</div>
                        <div style={{ fontSize: '11px', color: '#737373' }}>
                          {app.department} · {app.currentSemester}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{getWingLabel(app.targetWing)}</div>
                        <div style={{ fontSize: '11px', color: '#737373' }}>
                          {getClubLabel(app.targetClub)}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`${styles.statusText} ${
                            app.status === 'approved'
                              ? styles.statusApproved
                              : app.status === 'rejected'
                              ? styles.statusRejected
                              : styles.statusPending
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          {app.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleApproveClubMember(app.id)}
                              className={styles.iconActionBtn}
                            >
                              <Check style={{ width: '0.8rem', height: '0.8rem', color: '#059669' }} />
                              <span>Approve</span>
                            </button>
                          )}
                          {app.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleRejectClubMember(app.id)}
                              className={styles.iconActionBtn}
                            >
                              <X style={{ width: '0.8rem', height: '0.8rem', color: '#d97706' }} />
                              <span>Reject</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteClubMember(app.id)}
                            className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                            title="Delete Request"
                          >
                            <Trash2 style={{ width: '0.8rem', height: '0.8rem' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'events' && (
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>All Scheduled Events ({events.length})</h2>
            <button type="button" onClick={openCreateModal} className="cuec-btn cuec-btn-primary">
              <Plus style={{ width: '0.9rem', height: '0.9rem' }} />
              <span>Create Event</span>
            </button>
          </div>

          <div className={styles.eventList}>
            {events.map((evt) => (
              <div key={evt.id} className={styles.eventRow}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img
                    src={evt.bannerUrl || '/images/programming.jpg'}
                    alt={evt.title}
                    className={styles.eventThumb}
                  />
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#D40000' }}>
                      {evt.category} · {getWingLabel(evt.wingSlug)} · {evt.status.toUpperCase()}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>{evt.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#737373' }}>
                      {evt.date} · {evt.time} · {evt.venue} ·{' '}
                      <span className="font-mono">
                        {evt.registeredCount || 0}/{evt.capacity} registered
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.rowActions}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEventId(evt.id);
                      setActiveTab('roster');
                    }}
                    className={styles.iconActionBtn}
                  >
                    <Users style={{ width: '0.85rem', height: '0.85rem' }} />
                    <span>Attendees</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(evt)}
                    className={styles.iconActionBtn}
                  >
                    <Edit3 style={{ width: '0.85rem', height: '0.85rem' }} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(evt)}
                    className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                  >
                    <Trash2 style={{ width: '0.85rem', height: '0.85rem' }} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notices' && (
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Notice Board Posts ({announcements.length})</h2>
              <p style={{ fontSize: '0.75rem', color: '#737373', marginTop: '0.15rem' }}>
                Publish, pin, edit, or delete official circulars and competition alerts.
              </p>
            </div>
            <button type="button" onClick={openCreateNoticeModal} className="cuec-btn cuec-btn-primary">
              <Plus style={{ width: '0.9rem', height: '0.9rem' }} />
              <span>Post New Notice</span>
            </button>
          </div>

          <div className={styles.eventList}>
            {announcements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: '#737373' }}>
                No notices published yet.
              </div>
            ) : (
              announcements.map((ann) => (
                <div key={ann.id} className={styles.eventRow}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#D40000' }}>
                      {ann.pinned ? 'PINNED · ' : ''}
                      {String(ann.priority || 'normal').toUpperCase()} · {ann.category || 'Circular'} ·{' '}
                      {ann.date}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', marginTop: '0.15rem' }}>
                      {ann.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#737373', marginTop: '0.2rem' }}>
                      {ann.content}
                    </div>
                  </div>
                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      onClick={() => handleTogglePinNotice(ann)}
                      className={styles.iconActionBtn}
                    >
                      <Pin style={{ width: '0.8rem', height: '0.8rem', color: ann.pinned ? '#D40000' : undefined }} />
                      <span>{ann.pinned ? 'Unpin' : 'Pin'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditNoticeModal(ann)}
                      className={styles.iconActionBtn}
                    >
                      <Edit3 style={{ width: '0.8rem', height: '0.8rem' }} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteNotice(ann)}
                      className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                    >
                      <Trash2 style={{ width: '0.8rem', height: '0.8rem' }} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'gallery' && (
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Gallery Photo Posts ({filteredGallery.length})</h2>
              <p style={{ fontSize: '0.75rem', color: '#737373', marginTop: '0.15rem' }}>
                Add new campus highlight photos or delete existing items from wing albums.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                value={galleryWingFilter}
                onChange={(e) => setGalleryWingFilter(e.target.value)}
                className="cuec-select"
                style={{ width: 'auto' }}
                aria-label="Filter Gallery by Wing"
              >
                <option value="all">All 6 Albums</option>
                {WING_OPTIONS.map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setGalWing('sports');
                  setGalTitle('');
                  setGalEventName('');
                  setGalCaption('');
                  setGalUrl('/images/sports_field.jpg');
                  setGalFileData('');
                  setGalleryModalOpen(true);
                }}
                className="cuec-btn cuec-btn-primary"
              >
                <Plus style={{ width: '0.9rem', height: '0.9rem' }} />
                <span>Post New Photo</span>
              </button>
            </div>
          </div>

          <div className={styles.eventList}>
            {filteredGallery.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: '#737373' }}>
                No photos found for this album filter.
              </div>
            ) : (
              filteredGallery.map((item) => (
                <div key={item.id} className={styles.eventRow}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className={styles.eventThumb}
                    />
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#D40000' }}>
                        {getWingLabel(item.wingSlug)} · {item.eventName} · {item.date}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{item.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#737373' }}>{item.caption}</div>
                    </div>
                  </div>
                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteGalleryPost(item)}
                      className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                    >
                      <Trash2 style={{ width: '0.85rem', height: '0.85rem' }} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'roster' && (
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Event Attendee Roster &amp; Digital Passes</h2>
            {selectedEvent && (
              <button
                type="button"
                onClick={() => setAddStudentModal(true)}
                className="cuec-btn cuec-btn-primary"
              >
                <UserPlus style={{ width: '0.9rem', height: '0.9rem' }} />
                <span>Add &amp; Issue Pass</span>
              </button>
            )}
          </div>

          <div className={styles.rosterControls}>
            <select
              value={selectedEvent?.id || ''}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="cuec-select"
              aria-label="Select Event Roster"
            >
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.title} ({(evt.registrations || []).length} registered)
                </option>
              ))}
            </select>

            <div style={{ position: 'relative' }}>
              <Search
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '0.9rem',
                  height: '0.9rem',
                  color: '#a3a3a3'
                }}
              />
              <input
                type="text"
                value={attendeeSearch}
                onChange={(e) => setAttendeeSearch(e.target.value)}
                placeholder="Filter name, ID, pass code..."
                className="cuec-input"
                style={{ paddingLeft: '2.1rem' }}
              />
            </div>

            {selectedEvent && (
              <div
                className="font-mono"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  padding: '0 0.5rem'
                }}
              >
                {selectedEvent.registeredCount || 0} / {selectedEvent.capacity} Seats
              </div>
            )}
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Pass Code</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {attendees.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem', color: '#737373' }}>
                      No attendee registrations found for this event.
                    </td>
                  </tr>
                ) : (
                  attendees.map((reg) => (
                    <tr key={reg.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{reg.userName}</div>
                        <div style={{ fontSize: '11px', color: '#737373' }}>{reg.email}</div>
                      </td>
                      <td className="font-mono">{reg.studentId}</td>
                      <td className="font-mono" style={{ fontWeight: 700, color: '#D40000' }}>
                        {reg.ticketCode}
                      </td>
                      <td>
                        <span
                          className={`${styles.statusText} ${
                            reg.status === 'approved'
                              ? styles.statusApproved
                              : reg.status === 'rejected'
                              ? styles.statusRejected
                              : styles.statusPending
                          }`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            onClick={() => onOpenTicket(selectedEvent, reg)}
                            className={styles.iconActionBtn}
                            title="View Digital Pass"
                          >
                            <Ticket style={{ width: '0.8rem', height: '0.8rem' }} />
                            <span>Pass</span>
                          </button>
                          {reg.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleApproveReg(reg.id)}
                              className={styles.iconActionBtn}
                              title="Approve Registration"
                            >
                              <Check style={{ width: '0.8rem', height: '0.8rem', color: '#059669' }} />
                              <span>Approve</span>
                            </button>
                          )}
                          {reg.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleRejectReg(reg.id)}
                              className={styles.iconActionBtn}
                              title="Reject Registration"
                            >
                              <X style={{ width: '0.8rem', height: '0.8rem', color: '#d97706' }} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteReg(reg.id)}
                            className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                            title="Remove Record"
                          >
                            <Trash2 style={{ width: '0.8rem', height: '0.8rem' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'controllers' && (
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Controller Role Applications</h2>
              <p style={{ fontSize: '0.75rem', color: '#737373', marginTop: '0.15rem' }}>
                Approve applicants who submitted &ldquo;Apply as a Controller&rdquo; to grant
                Controller Dashboard access.
              </p>
            </div>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>ID &amp; Department</th>
                  <th>Requested Wing</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {controllerApps.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem', color: '#737373' }}>
                      No controller applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  controllerApps.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{app.name}</div>
                        <div style={{ fontSize: '11px', color: '#737373' }}>{app.email}</div>
                        {app.reason && (
                          <div style={{ fontSize: '11px', color: '#737373', marginTop: '0.2rem' }}>
                            &ldquo;{app.reason}&rdquo;
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="font-mono">{app.studentId}</div>
                        <div style={{ fontSize: '11px', color: '#737373' }}>{app.department}</div>
                      </td>
                      <td>{getWingLabel(app.assignedWing)}</td>
                      <td>
                        <span
                          className={`${styles.statusText} ${
                            app.status === 'approved'
                              ? styles.statusApproved
                              : app.status === 'rejected'
                              ? styles.statusRejected
                              : styles.statusPending
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          {app.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleReviewControllerApp(app.id, 'approved')}
                              className={styles.iconActionBtn}
                            >
                              <Check style={{ width: '0.8rem', height: '0.8rem', color: '#059669' }} />
                              <span>Approve</span>
                            </button>
                          )}
                          {app.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleReviewControllerApp(app.id, 'rejected')}
                              className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                            >
                              <X style={{ width: '0.8rem', height: '0.8rem' }} />
                              <span>Reject</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {eventModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setEventModalOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>
                {editingId ? 'Edit Campus Event' : 'Publish New Campus Event'}
              </h3>
              <button type="button" onClick={() => setEventModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className={styles.formGrid}>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Event Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. City University Annual Tech & Cultural Fest"
                  className="cuec-input"
                />
              </div>

              <div>
                <label className={styles.fieldLabel}>Organizing Wing</label>
                <select
                  value={wingSlug}
                  onChange={(e) => handleWingChange(e.target.value)}
                  className="cuec-select"
                >
                  {WING_OPTIONS.map((w) => (
                    <option key={w.slug} value={w.slug}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel}>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="cuec-select"
                >
                  <option>Workshop</option>
                  <option>Competition</option>
                  <option>Community</option>
                  <option>Tournament</option>
                  <option>Research Conference</option>
                  <option>Tour &amp; Picnic</option>
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel}>Event Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="cuec-input"
                />
              </div>

              <div>
                <label className={styles.fieldLabel}>Time Window</label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="10:00 AM - 02:00 PM"
                  className="cuec-input"
                />
              </div>

              <div>
                <label className={styles.fieldLabel}>Venue</label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Main University Auditorium"
                  className="cuec-input"
                />
              </div>

              <div>
                <label className={styles.fieldLabel}>Seat Capacity</label>
                <input
                  type="number"
                  min="10"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="cuec-input"
                />
              </div>

              <div>
                <label className={styles.fieldLabel}>Event Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="cuec-select"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel}>Banner Image Path / URL</label>
                <input
                  type="text"
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  className="cuec-input"
                />
              </div>

              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Chief Guests / Mentors (comma-separated)</label>
                <input
                  type="text"
                  value={chiefGuests}
                  onChange={(e) => setChiefGuests(e.target.value)}
                  placeholder="Dr. Shahinur Alam, Prof. Dr. Md. Shafiul Alam"
                  className="cuec-input"
                />
              </div>

              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Event Overview &amp; Agenda</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the event schedule, prizes, or key activities..."
                  className="cuec-textarea"
                />
              </div>

              <div className={styles.fullSpan} style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setEventModalOpen(false)}
                  className={styles.iconActionBtn}
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="cuec-btn cuec-btn-primary">
                  {busy ? 'Saving...' : editingId ? 'Save Event Changes' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {noticeModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setNoticeModalOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>
                {editingNoticeId ? 'Edit Official Notice' : 'Publish New Official Notice'}
              </h3>
              <button type="button" onClick={() => setNoticeModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            <form onSubmit={handleSaveNotice} className={styles.formGrid}>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Notice Title</label>
                <input
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="e.g. Intra-University Hackathon Registration Open"
                  className="cuec-input"
                  required
                />
              </div>
              <div>
                <label className={styles.fieldLabel}>Priority</label>
                <select
                  value={noticePriority}
                  onChange={(e) => setNoticePriority(e.target.value)}
                  className="cuec-select"
                >
                  <option value="normal">General Update</option>
                  <option value="important">Important Notice</option>
                  <option value="competition">Contest / Audition</option>
                  <option value="urgent">Urgent Circular</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Target Club</label>
                <select
                  value={noticeClubId}
                  onChange={(e) => setNoticeClubId(e.target.value)}
                  className="cuec-select"
                >
                  <option value="all">All Wings</option>
                  <option value="computer_club">Computer Club (CUCC)</option>
                  <option value="events_and_clubs">Events &amp; Clubs</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Category Label</label>
                <input
                  type="text"
                  value={noticeCategory}
                  onChange={(e) => setNoticeCategory(e.target.value)}
                  className="cuec-input"
                />
              </div>
              <div>
                <label className={styles.fieldLabel}>Attachment Filename (Optional)</label>
                <input
                  type="text"
                  value={noticeAttachment}
                  onChange={(e) => setNoticeAttachment(e.target.value)}
                  placeholder="Circular.pdf"
                  className="cuec-input"
                />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Notice Content</label>
                <textarea
                  rows={4}
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  placeholder="Write the official notice details..."
                  className="cuec-textarea"
                  required
                />
              </div>
              <label className={styles.fullSpan} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={noticePinned}
                  onChange={(e) => setNoticePinned(e.target.checked)}
                />
                <span>Pin this notice to the top of the Notice Board</span>
              </label>
              <div className={styles.fullSpan} style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setNoticeModalOpen(false)}
                  className={styles.iconActionBtn}
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="cuec-btn cuec-btn-primary">
                  {busy ? 'Saving...' : editingNoticeId ? 'Update Notice' : 'Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {galleryModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setGalleryModalOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>Publish New Gallery Photo</h3>
              <button type="button" onClick={() => setGalleryModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            <form onSubmit={handleCreateGalleryPost} className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Target Album Wing</label>
                <select
                  value={galWing}
                  onChange={(e) => {
                    const slug = e.target.value;
                    setGalWing(slug);
                    const preset = WING_OPTIONS.find((w) => w.slug === slug);
                    if (preset && !galFileData) setGalUrl(preset.banner);
                  }}
                  className="cuec-select"
                >
                  {WING_OPTIONS.map((w) => (
                    <option key={w.slug} value={w.slug}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Photo Title</label>
                <input
                  type="text"
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="e.g. CPCL Final Match Trophy"
                  className="cuec-input"
                  required
                />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Upload Photo File (or enter URL below)</label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '0.65rem',
                    border: '1px dashed #d4d4d4',
                    cursor: 'pointer',
                    fontSize: '0.8rem'
                  }}
                >
                  <Upload style={{ width: '0.95rem', height: '0.95rem', color: '#D40000' }} />
                  <span>{galFileData ? 'Image file ready to upload' : 'Choose an image file from device...'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleGalFilePick}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Image Path or URL</label>
                <input
                  type="text"
                  value={galUrl}
                  onChange={(e) => setGalUrl(e.target.value)}
                  placeholder="/images/sports_field.jpg"
                  className="cuec-input"
                />
              </div>
              <div>
                <label className={styles.fieldLabel}>Event Name</label>
                <input
                  type="text"
                  value={galEventName}
                  onChange={(e) => setGalEventName(e.target.value)}
                  placeholder="e.g. City Premier Cricket League"
                  className="cuec-input"
                />
              </div>
              <div>
                <label className={styles.fieldLabel}>Caption</label>
                <input
                  type="text"
                  value={galCaption}
                  onChange={(e) => setGalCaption(e.target.value)}
                  placeholder="Highlights from campus..."
                  className="cuec-input"
                />
              </div>
              <div className={styles.fullSpan} style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setGalleryModalOpen(false)}
                  className={styles.iconActionBtn}
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="cuec-btn cuec-btn-primary">
                  {busy ? 'Publishing...' : 'Publish Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {addStudentModal && selectedEvent && (
        <div className={styles.modalBackdrop} onClick={() => setAddStudentModal(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '28rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                Issue Pass · {selectedEvent.title}
              </h3>
              <button type="button" onClick={() => setAddStudentModal(false)} aria-label="Close">
                <X style={{ width: '1rem', height: '1rem' }} />
              </button>
            </div>
            <form onSubmit={handleManualAddStudent} className={styles.formGrid}>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Student Full Name</label>
                <input
                  type="text"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  required
                  className="cuec-input"
                />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Student ID</label>
                <input
                  type="text"
                  value={stuId}
                  onChange={(e) => setStuId(e.target.value)}
                  required
                  className="cuec-input"
                />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Email Address</label>
                <input
                  type="email"
                  value={stuEmail}
                  onChange={(e) => setStuEmail(e.target.value)}
                  required
                  className="cuec-input"
                />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Department</label>
                <input
                  type="text"
                  value={stuDept}
                  onChange={(e) => setStuDept(e.target.value)}
                  className="cuec-input"
                />
              </div>
              <div className={styles.fullSpan} style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setAddStudentModal(false)}
                  className={styles.iconActionBtn}
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="cuec-btn cuec-btn-primary">
                  Issue &amp; Approve Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className={styles.modalBackdrop} onClick={() => setDeleteTarget(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '26rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
              Delete Event &ldquo;{deleteTarget.title}&rdquo;?
            </h3>
            <p style={{ fontSize: '0.8125rem', color: '#737373', marginTop: '0.5rem', lineHeight: 1.5 }}>
              This removes the event and its attendee pass records from the portal.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className={styles.iconActionBtn}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmDelete}
                className="cuec-btn cuec-btn-primary"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
