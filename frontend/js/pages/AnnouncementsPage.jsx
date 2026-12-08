import React, { useState, useEffect } from 'react';
import {
  Bell,
  Calendar,
  Search,
  Pin,
  Flame,
  Plus,
  Edit3,
  Trash2,
  X,
  FileText
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { validateNoticeForm } from '../validation.js';
import styles from './AnnouncementsPage.module.css';

export function AnnouncementsPage({
  announcements,
  selectedNoticeModal,
  onGoToEvents,
  onAnnouncementCreated,
  onAnnouncementUpdated,
  onAnnouncementDeleted
}) {
  const { user, isEventManager } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [clubFilter, setClubFilter] = useState('all');

  // Controller Notice Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('normal');
  const [category, setCategory] = useState('Official Circular');
  const [clubId, setClubId] = useState('all');
  const [attachmentName, setAttachmentName] = useState('');
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (selectedNoticeModal?.title) {
      setSearchQuery(selectedNoticeModal.title);
    }
  }, [selectedNoticeModal]);

  const sortedAnnouncements = [...(announcements || [])].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });

  const filtered = sortedAnnouncements.filter((item) => {
    if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;
    if (clubFilter !== 'all' && item.clubId !== clubFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        item.title?.toLowerCase().includes(q) ||
        item.content?.toLowerCase().includes(q) ||
        item.author?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openCreateModal = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setPriority('normal');
    setCategory('Official Circular');
    setClubId('all');
    setAttachmentName('');
    setPinned(false);
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (ann) => {
    setEditingId(ann.id);
    setTitle(ann.title || '');
    setContent(ann.content || '');
    setPriority(ann.priority || 'normal');
    setCategory(ann.category || 'Official Circular');
    setClubId(ann.clubId || 'all');
    setAttachmentName(ann.attachmentName || '');
    setPinned(Boolean(ann.pinned));
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSaveNotice = async (e) => {
    e.preventDefault();
    const err = validateNoticeForm({ title, content });
    if (err) {
      setErrorMsg(err);
      return;
    }

    setBusy(true);
    setErrorMsg('');
    const payload = {
      title: title.trim(),
      content: content.trim(),
      priority,
      category: category.trim() || 'Official Circular',
      clubId,
      attachmentName: attachmentName.trim(),
      pinned,
      authorName: user?.name || 'CUEC Event Directorate'
    };

    try {
      if (editingId) {
        const res = await api.updateAnnouncement(editingId, payload);
        if (res.success && res.announcement) {
          onAnnouncementUpdated?.(res.announcement);
        }
      } else {
        const res = await api.createAnnouncement(payload);
        if (res.success && res.announcement) {
          onAnnouncementCreated?.(res.announcement);
        }
      }
      setModalOpen(false);
    } catch (apiErr) {
      setErrorMsg(apiErr.message || 'Could not save notice.');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePin = async (ann) => {
    try {
      const res = await api.updateAnnouncement(ann.id, { pinned: !ann.pinned });
      if (res.success && res.announcement) {
        onAnnouncementUpdated?.(res.announcement);
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteNotice = async (ann) => {
    try {
      const res = await api.deleteAnnouncement(ann.id);
      if (res.success) {
        onAnnouncementDeleted?.(ann.id);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>Official University Circulars</span>
          <h1 className={styles.title}>Notices &amp; Event Announcements</h1>
          <p className={styles.subtitle}>
            Stay up to date with official club circulars, competition calls, tournament schedules,
            and campus excursion notices.
          </p>
        </div>

        {isEventManager && (
          <button type="button" onClick={openCreateModal} className="cuec-btn cuec-btn-primary">
            <Plus style={{ width: '0.95rem', height: '0.95rem' }} />
            <span>Announce Notice</span>
          </button>
        )}
      </div>

      <div className={styles.filterCard}>
        <div className={styles.filterGrid}>
          <div style={{ position: 'relative' }}>
            <Search
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '0.95rem',
                height: '0.95rem',
                color: '#a3a3a3'
              }}
            />
            <input
              type="text"
              placeholder="Search notices by keyword, author, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="cuec-input"
              style={{ paddingLeft: '2.2rem' }}
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="cuec-select"
            aria-label="Filter by Priority"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent Circulars</option>
            <option value="competition">Contests &amp; Tournaments</option>
            <option value="important">Important Notices</option>
            <option value="normal">General Updates</option>
          </select>

          <select
            value={clubFilter}
            onChange={(e) => setClubFilter(e.target.value)}
            className="cuec-select"
            aria-label="Filter by Club"
          >
            <option value="all">All Club Entities</option>
            <option value="computer_club">Computer Clubs</option>
            <option value="events_and_clubs">Events &amp; Clubs</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          style={{
            padding: '3rem 1.5rem',
            borderRadius: '1.25rem',
            border: '1px dashed #d4d4d4',
            textAlign: 'center',
            color: '#737373'
          }}
        >
          No notices match your current filters.
        </div>
      ) : (
        <div className={styles.list}>
          {filtered.map((ann) => {
            const isSelected = selectedNoticeModal?.id === ann.id;
            return (
              <div
                key={ann.id}
                className={`${styles.card} ${ann.pinned ? styles.cardPinned : ''} ${
                  isSelected ? styles.cardHighlighted : ''
                }`}
              >
                <div className={styles.cardTopRow}>
                  <div className={styles.badgesRow}>
                    {ann.pinned && (
                      <span className={`${styles.badge} ${styles.badgePinned}`}>
                        <Pin style={{ width: '0.7rem', height: '0.7rem' }} />
                        <span>Pinned</span>
                      </span>
                    )}
                    {ann.priority === 'urgent' && (
                      <span className={`${styles.badge} ${styles.badgeUrgent}`}>
                        <Flame style={{ width: '0.7rem', height: '0.7rem' }} />
                        <span>Urgent</span>
                      </span>
                    )}
                    {ann.priority === 'competition' && (
                      <span className={`${styles.badge} ${styles.badgeCompetition}`}>
                        Contest Alert
                      </span>
                    )}
                    {ann.priority === 'important' && (
                      <span className={`${styles.badge} ${styles.badgeImportant}`}>
                        Important
                      </span>
                    )}
                    <span className={`${styles.badge} ${styles.badgeNeutral}`}>
                      {ann.category || 'Official Circular'}
                    </span>
                    <span className={`${styles.badge} ${styles.badgeNeutral} font-mono`}>
                      {ann.clubId === 'computer_club'
                        ? 'Computer Club'
                        : ann.clubId === 'events_and_clubs'
                        ? 'Events & Clubs'
                        : 'All Wings'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="font-mono" style={{ fontSize: '0.75rem', color: '#737373' }}>
                      {ann.date} · {ann.author}
                    </span>

                    {isEventManager && (
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          onClick={() => handleTogglePin(ann)}
                          className={styles.iconBtn}
                          title={ann.pinned ? 'Unpin Notice' : 'Pin Notice'}
                        >
                          <Pin style={{ width: '0.8rem', height: '0.8rem', color: ann.pinned ? '#D40000' : undefined }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(ann)}
                          className={styles.iconBtn}
                          title="Edit Notice"
                        >
                          <Edit3 style={{ width: '0.8rem', height: '0.8rem' }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteNotice(ann)}
                          className={`${styles.iconBtn} ${styles.dangerBtn}`}
                          title="Delete Notice"
                        >
                          <Trash2 style={{ width: '0.8rem', height: '0.8rem' }} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{ann.title}</h2>
                <p className={styles.content}>{ann.content}</p>

                <div className={styles.cardFooter}>
                  <button
                    type="button"
                    onClick={onGoToEvents}
                    className="cuec-btn cuec-btn-primary"
                  >
                    <Calendar style={{ width: '0.9rem', height: '0.9rem' }} />
                    <span>Browse Related Events</span>
                  </button>

                  {ann.attachmentName && (
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.75rem',
                        color: '#737373',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                    >
                      <FileText style={{ width: '0.85rem', height: '0.85rem', color: '#D40000' }} />
                      <span>{ann.attachmentName}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && isEventManager && (
        <div className="cuec-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <div className={styles.kicker}>Controller Notice Publishing</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  {editingId ? 'Edit Official Notice' : 'Announce New Notice'}
                </h3>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            {errorMsg && (
              <div style={{ padding: '0.65rem 0.85rem', borderRadius: '0.65rem', backgroundColor: '#fef2f2', color: '#991b1b', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSaveNotice} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                  Notice Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Intra-University Programming Contest Registration Open"
                  className="cuec-input"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="cuec-select"
                  >
                    <option value="normal">General Update</option>
                    <option value="important">Important Notice</option>
                    <option value="competition">Contest / Audition</option>
                    <option value="urgent">Urgent Circular</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Target Club
                  </label>
                  <select
                    value={clubId}
                    onChange={(e) => setClubId(e.target.value)}
                    className="cuec-select"
                  >
                    <option value="all">All Wings</option>
                    <option value="computer_club">Computer Clubs</option>
                    <option value="events_and_clubs">Events &amp; Clubs</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Category Label
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="cuec-input"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Attachment Filename (Optional)
                  </label>
                  <input
                    type="text"
                    value={attachmentName}
                    onChange={(e) => setAttachmentName(e.target.value)}
                    placeholder="Schedule.pdf"
                    className="cuec-input"
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                  Notice Content
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write the full announcement details..."
                  className="cuec-textarea"
                  required
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                />
                <span>Pin this notice to the top of the Notice Board</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={styles.iconBtn}
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="cuec-btn cuec-btn-primary">
                  <Bell style={{ width: '0.9rem', height: '0.9rem' }} />
                  <span>{busy ? 'Saving...' : editingId ? 'Update Notice' : 'Publish Notice'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
