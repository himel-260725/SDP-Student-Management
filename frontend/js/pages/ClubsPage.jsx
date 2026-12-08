import React, { useState, useEffect } from 'react';
import {
  Clock,
  MapPin,
  CheckCircle2,
  Award,
  BookOpen,
  UserCheck,
  UserPlus,
  Search,
  Check,
  X,
  LogIn,
  Shield,
  Sparkles
} from 'lucide-react';
import { WingIcon } from '../components/WingIcon.jsx';
import { useAuth } from '../auth.js';
import { api } from '../api.js';
import styles from './ClubsPage.module.css';

export function ClubsPage({
  clubs,
  clubApplications = [],
  onApplicationAdded,
  onApplicationUpdated,
  onRefreshData,
  selectedWing,
  setSelectedWing,
  openAuthModal
}) {
  const { user, isEventController } = useAuth();
  const isStudent = user?.role === 'user';
  const [activeClubTab, setActiveClubTab] = useState('events_and_clubs');
  const [activeWingSlug, setActiveWingSlug] = useState('sports');

  // Student Join Club modal state
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [statement, setStatement] = useState('');
  const [experience, setExperience] = useState('');
  const [semester, setSemester] = useState(user?.semester || '3rd Semester');
  const [joinBusy, setJoinBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Controller Approval modal state
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [approvalSearch, setApprovalSearch] = useState('');
  const [approvalWingFilter, setApprovalWingFilter] = useState('all');
  const [approvalBusy, setApprovalBusy] = useState(false);

  useEffect(() => {
    if (selectedWing) {
      setActiveClubTab(selectedWing.clubId || 'events_and_clubs');
      setActiveWingSlug(selectedWing.slug || 'sports');
      setSelectedWing(null);
    }
  }, [selectedWing, setSelectedWing]);

  useEffect(() => {
    if (user?.semester) {
      setSemester(user.semester);
    }
  }, [user]);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 4500);
    return () => clearTimeout(t);
  }, [feedback]);

  const clubList = clubs || [];
  const currentClub = clubList.find((c) => c.id === activeClubTab) || clubList[0];
  const wings = currentClub?.wings || [];
  const activeWing = wings.find((w) => w.slug === activeWingSlug) || wings[0];

  const handleClubChange = (clubId) => {
    setActiveClubTab(clubId);
    const nextClub = clubList.find((c) => c.id === clubId);
    if (nextClub?.wings?.length) {
      setActiveWingSlug(nextClub.wings[0].slug);
    }
  };

  // Student's own application for the active wing
  const myWingApp =
    user && activeWing
      ? clubApplications.find(
          (a) =>
            a.targetWing === activeWing.slug &&
            (a.userId === user.id ||
              a.applicantEmail?.toLowerCase() === user.email?.toLowerCase() ||
              (user.studentId && a.studentId === user.studentId))
        )
      : null;

  const pendingForWing = activeWing
    ? clubApplications.filter((a) => a.targetWing === activeWing.slug && a.status === 'pending')
    : [];

  const pendingForClub = currentClub
    ? clubApplications.filter((a) => a.targetClub === currentClub.id && a.status === 'pending')
    : [];

  const handleJoinClick = () => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (!isStudent) {
      setFeedback({ type: 'error', text: 'Only signed-in student accounts can register for a club.' });
      return;
    }
    setStatement('');
    setExperience('');
    setJoinModalOpen(true);
  };

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    if (!isStudent || !activeWing) return;
    setJoinBusy(true);
    try {
      const res = await api.submitClubApplication({
        targetClub: activeWing.clubId,
        targetWing: activeWing.slug,
        currentSemester: semester,
        statementOfIntent: statement.trim() || `Interested in joining ${activeWing.name}.`,
        experience: experience.trim()
      });
      if (res.success && res.application) {
        onApplicationAdded?.(res.application);
        setJoinModalOpen(false);
        setFeedback({
          type: 'success',
          text: res.message || `Membership request submitted for ${activeWing.name}!`
        });
        onRefreshData?.();
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not submit membership request.' });
    } finally {
      setJoinBusy(false);
    }
  };

  const handleApprove = async (appId) => {
    setApprovalBusy(true);
    try {
      const res = await api.approveClubApplication(appId);
      if (res.success && res.application) {
        onApplicationUpdated?.(res.application, res.club);
        setFeedback({ type: 'success', text: res.message || 'Member request approved!' });
        onRefreshData?.();
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to approve request.' });
    } finally {
      setApprovalBusy(false);
    }
  };

  const handleReject = async (appId) => {
    setApprovalBusy(true);
    try {
      const res = await api.rejectClubApplication(appId);
      if (res.success && res.application) {
        onApplicationUpdated?.(res.application);
        setFeedback({ type: 'success', text: res.message || 'Member request rejected.' });
        onRefreshData?.();
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to reject request.' });
    } finally {
      setApprovalBusy(false);
    }
  };

  const filteredModalApps = pendingForClub.filter((app) => {
    if (approvalWingFilter !== 'all' && app.targetWing !== approvalWingFilter) return false;
    if (approvalSearch.trim()) {
      const q = approvalSearch.trim().toLowerCase();
      return (
        app.applicantName?.toLowerCase().includes(q) ||
        app.studentId?.toLowerCase().includes(q) ||
        app.applicantEmail?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (!currentClub || !activeWing) {
    return <div className={styles.page}>Loading clubs directory...</div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>Official University Clubs &amp; Wings</span>
          <h1 className={styles.title}>Clubs Directory &amp; Membership</h1>
          <p className={styles.subtitle}>
            Explore City University’s two central bodies—Computer Clubs and Events &amp;
            Clubs—and join any of the 6 specialized student wings.
          </p>
        </div>

        <div className={styles.clubSwitcher}>
          {clubList.map((club) => {
            const label =
              club.id === 'computer_club'
                ? 'Computer Clubs'
                : club.id === 'events_and_clubs'
                ? 'Events & Clubs'
                : club.shortName || club.name;
            return (
              <button
                key={club.id}
                type="button"
                onClick={() => handleClubChange(club.id)}
                className={`${styles.clubTabBtn} ${
                  activeClubTab === club.id ? styles.clubTabBtnActive : ''
                }`}
              >
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`${styles.toast} ${
            feedback.type === 'success' ? styles.toastSuccess : styles.toastError
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss">
            <X style={{ width: '0.9rem', height: '0.9rem' }} />
          </button>
        </div>
      )}

      {activeClubTab !== 'computer_club' && (
        <>
          <div className={styles.clubSummaryBanner}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#fda4af', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            {currentClub.motto}
          </div>
          <h2 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.85rem)', fontWeight: 800 }}>
            {currentClub.name}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#f5d0d9', lineHeight: 1.6 }}>
            {currentClub.description}
          </p>
          <div style={{ fontSize: '0.78rem', color: '#fecdd3', display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.25rem' }}>
            <span>
              <strong>Advisor:</strong> {currentClub.advisorName} ({currentClub.advisorDesignation})
            </span>
            <span>
              <strong>President:</strong> {currentClub.presidentName}
            </span>
          </div>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statBox}>
            <div className={styles.statNum}>{currentClub.establishedYear || 2010}</div>
            <div className={styles.statLabel}>Established</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statNum}>{currentClub.totalMembers || 0}+</div>
            <div className={styles.statLabel}>Members</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statNum}>{wings.length}</div>
            <div className={styles.statLabel}>Active Wings</div>
          </div>
        </div>
      </div>

      <div className={styles.wingTabsRow}>
        {wings.map((wing) => {
          const isSelected = wing.slug === activeWing.slug;
          return (
            <button
              key={wing.id}
              type="button"
              onClick={() => setActiveWingSlug(wing.slug)}
              className={`${styles.wingTabBtn} ${isSelected ? styles.wingTabBtnActive : ''}`}
            >
              <WingIcon slug={wing.slug} size={18} isSelected={isSelected} />
              <span>{wing.name}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.wingCard}>
        <div className={styles.wingBanner}>
          <img
            src={activeWing.bannerUrl || '/images/programming.jpg'}
            alt={activeWing.name}
            className={styles.wingBannerImg}
          />
          <div className={styles.wingBannerScrim} />
          <div className={styles.wingBannerContent}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  padding: '0.25rem 0.65rem',
                  borderRadius: '9999px',
                  backgroundColor: '#D40000',
                  fontSize: '10px',
                  fontWeight: 800,
                  textTransform: 'uppercase'
                }}
              >
                {activeWing.badge}
              </span>
              <span
                style={{
                  padding: '0.25rem 0.65rem',
                  borderRadius: '9999px',
                  backgroundColor: 'rgba(0,0,0,0.6)',
                  fontSize: '10px',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}
              >
                {activeWing.kicker}
              </span>
            </div>
            <h3 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800 }}>
              {activeWing.name}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#e5e5e5', maxWidth: '42rem' }}>
              {activeWing.fullDesc}
            </p>
          </div>
        </div>

        <div className={styles.scheduleBar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem' }}>
            <Clock style={{ width: '1rem', height: '1rem', color: '#D40000', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#737373', textTransform: 'uppercase' }}>
                Weekly Schedule
              </div>
              <div style={{ fontWeight: 700 }}>{activeWing.weeklySchedule}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem' }}>
            <MapPin style={{ width: '1rem', height: '1rem', color: '#D40000', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#737373', textTransform: 'uppercase' }}>
                Campus Location
              </div>
              <div style={{ fontWeight: 700 }}>{activeWing.roomLocation}</div>
            </div>
          </div>

          <div>
            {isEventController ? (
              <button
                type="button"
                onClick={() => {
                  setApprovalWingFilter(activeWing.slug);
                  setApprovalModalOpen(true);
                }}
                className="cuec-btn cuec-btn-primary"
              >
                <UserCheck style={{ width: '0.9rem', height: '0.9rem' }} />
                <span>
                  Approve Requests {pendingForWing.length > 0 ? `(${pendingForWing.length})` : ''}
                </span>
              </button>
            ) : !isStudent ? null : myWingApp?.status === 'approved' ? (
              <span className={`${styles.statusPill} ${styles.statusApproved}`}>
                <CheckCircle2 style={{ width: '0.9rem', height: '0.9rem' }} />
                <span>Approved Member</span>
              </span>
            ) : myWingApp?.status === 'pending' ? (
              <span className={`${styles.statusPill} ${styles.statusPending}`}>
                <Clock style={{ width: '0.9rem', height: '0.9rem' }} />
                <span>Request Pending Approval</span>
              </span>
            ) : (
              <button type="button" onClick={handleJoinClick} className="cuec-btn cuec-btn-primary">
                <UserPlus style={{ width: '0.9rem', height: '0.9rem' }} />
                <span>Join {activeWing.name}</span>
              </button>
            )}
          </div>
        </div>

        <div className={styles.detailGrid}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <div>
              <h4 className={styles.sectionHeading}>
                <BookOpen style={{ width: '1rem', height: '1rem', color: '#D40000' }} />
                <span>Mission &amp; Strategic Vision</span>
              </h4>
              <div className={styles.visionBox}>{activeWing.vision}</div>
            </div>

            <div>
              <h4 className={styles.sectionHeading}>
                <CheckCircle2 style={{ width: '1rem', height: '1rem', color: '#D40000' }} />
                <span>Regular Activities &amp; Flagship Programs</span>
              </h4>
              <div className={styles.listStack}>
                {(activeWing.keyActivities || []).map((act, idx) => (
                  <div key={idx} className={styles.activityRow}>
                    <span
                      className="font-mono"
                      style={{
                        width: '1.35rem',
                        height: '1.35rem',
                        borderRadius: '9999px',
                        backgroundColor: '#fee2e2',
                        color: '#D40000',
                        fontSize: '11px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span style={{ fontWeight: 600 }}>{act}</span>
                  </div>
                ))}
              </div>
            </div>

            {activeWing.pastAchievements && activeWing.pastAchievements.length > 0 && (
              <div>
                <h4 className={styles.sectionHeading}>
                  <Award style={{ width: '1rem', height: '1rem', color: '#D40000' }} />
                  <span>Recent Achievements &amp; University Honors</span>
                </h4>
                <div className={styles.listStack}>
                  {activeWing.pastAchievements.map((ach, idx) => (
                    <div key={idx} className={styles.achievementCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ fontSize: '0.875rem' }}>{ach.title}</strong>
                        <span
                          className="font-mono"
                          style={{
                            padding: '0.15rem 0.5rem',
                            borderRadius: '0.35rem',
                            backgroundColor: '#fde68a',
                            color: '#78350f',
                            fontSize: '10px',
                            fontWeight: 800
                          }}
                        >
                          {ach.year}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.78rem', color: '#737373', marginTop: '0.25rem' }}>
                        {ach.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className={styles.membershipCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '0.85rem', color: '#D40000', textTransform: 'uppercase' }}>
                  {isEventController ? (
                    <Shield style={{ width: '1rem', height: '1rem' }} />
                  ) : (
                    <UserPlus style={{ width: '1rem', height: '1rem' }} />
                  )}
                  <span>{isEventController ? 'Controller Wing Approvals' : 'Club Membership'}</span>
                </div>
                {isEventController && pendingForWing.length > 0 && (
                  <span className={`${styles.statusPill} ${styles.statusPending}`}>
                    {pendingForWing.length} Pending
                  </span>
                )}
              </div>

              {isEventController ? (
                <>
                  <p style={{ fontSize: '0.8rem', lineHeight: 1.55, color: '#525252' }}>
                    Review student membership requests for <strong>{activeWing.name}</strong> and
                    approve new members into the club.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setApprovalWingFilter(activeWing.slug);
                      setApprovalModalOpen(true);
                    }}
                    className="cuec-btn cuec-btn-primary"
                    style={{ width: '100%' }}
                  >
                    <UserCheck style={{ width: '0.95rem', height: '0.95rem' }} />
                    <span>Review &amp; Approve Member Requests ({pendingForWing.length})</span>
                  </button>
                </>
              ) : !user ? (
                <>
                  <p style={{ fontSize: '0.8rem', lineHeight: 1.55, color: '#525252' }}>
                    Want to become an official member of <strong>{activeWing.name}</strong>? Sign in
                    with your student account to submit your club registration request.
                  </p>
                  <button
                    type="button"
                    onClick={openAuthModal}
                    className="cuec-btn cuec-btn-primary"
                    style={{ width: '100%' }}
                  >
                    <LogIn style={{ width: '0.95rem', height: '0.95rem' }} />
                    <span>Sign In as Student to Join Club</span>
                  </button>
                </>
              ) : !isStudent ? (
                <p style={{ fontSize: '0.8rem', lineHeight: 1.55, color: '#525252' }}>
                  Signed in as <strong>{user.name}</strong>. Please sign in with a student account
                  to register for club membership.
                </p>
              ) : myWingApp?.status === 'approved' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <span className={`${styles.statusPill} ${styles.statusApproved}`}>
                    <CheckCircle2 style={{ width: '0.85rem', height: '0.85rem' }} />
                    <span>Official Approved Member</span>
                  </span>
                  <p style={{ fontSize: '0.78rem', color: '#065f46' }}>
                    You are an approved member of {activeWing.name}. Look out for weekly sessions in{' '}
                    {activeWing.roomLocation}.
                  </p>
                </div>
              ) : myWingApp?.status === 'pending' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <span className={`${styles.statusPill} ${styles.statusPending}`}>
                    <Clock style={{ width: '0.85rem', height: '0.85rem' }} />
                    <span>Pending Controller Approval</span>
                  </span>
                  <p style={{ fontSize: '0.78rem', color: '#737373' }}>
                    Your membership request was submitted on{' '}
                    {myWingApp.submittedAt
                      ? new Date(myWingApp.submittedAt).toLocaleDateString()
                      : 'recently'}
                    . An Event Controller will review it shortly.
                  </p>
                </div>
              ) : (
                <>
                  <p style={{ fontSize: '0.8rem', lineHeight: 1.55, color: '#525252' }}>
                    Signed in as <strong>{user.name}</strong> ({user.studentId}). Apply now to join{' '}
                    <strong>{activeWing.name}</strong>.
                  </p>
                  {myWingApp?.status === 'rejected' && (
                    <span className={`${styles.statusPill} ${styles.statusRejected}`}>
                      Previous request rejected: {myWingApp.adminNotes || 'Please review details'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleJoinClick}
                    className="cuec-btn cuec-btn-primary"
                    style={{ width: '100%' }}
                  >
                    <UserPlus style={{ width: '0.95rem', height: '0.95rem' }} />
                    <span>Join {activeWing.name}</span>
                  </button>
                </>
              )}
            </div>

            <div className={styles.sidePanel}>
              <h4 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#737373' }}>
                Wing Leadership &amp; Conveners
              </h4>
              {(activeWing.conveners || []).map((conv) => (
                <div key={conv.id} className={styles.convenerRow}>
                  <img
                    src={conv.avatar || '/city-university-logo.jpg'}
                    alt={conv.name}
                    style={{ width: '2.75rem', height: '2.75rem', borderRadius: '9999px', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{conv.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#D40000', fontWeight: 600 }}>
                      {conv.designation}
                    </div>
                    <div style={{ fontSize: '11px', color: '#737373' }}>{conv.department}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.sidePanel}>
              <h4 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#737373' }}>
                Member Benefits &amp; Perks
              </h4>
              <div className={styles.listStack}>
                {(activeWing.membershipPerks || []).map((perk, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                    <Sparkles style={{ width: '0.85rem', height: '0.85rem', color: '#D40000', flexShrink: 0 }} />
                    <span>{perk}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {joinModalOpen && isStudent && (
        <div className="cuec-modal-backdrop" onClick={() => setJoinModalOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <div className={styles.kicker}>Student Club Registration</div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Join {activeWing.name}</h3>
              </div>
              <button type="button" onClick={() => setJoinModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            <form onSubmit={handleJoinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Student Name
                  </label>
                  <input type="text" value={user.name} disabled className="cuec-input" />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Student ID
                  </label>
                  <input type="text" value={user.studentId} disabled className="cuec-input" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Department
                  </label>
                  <input type="text" value={user.department || 'CSE'} disabled className="cuec-input" />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Current Semester
                  </label>
                  <input
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="cuec-input"
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                  Why do you want to join {activeWing.name}?
                </label>
                <textarea
                  rows={3}
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  placeholder="Share your interest, goals, or skills..."
                  className="cuec-textarea"
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                  Prior Experience (Optional)
                </label>
                <input
                  type="text"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="Projects, contests, sports, or cultural activities"
                  className="cuec-input"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setJoinModalOpen(false)}
                  className={styles.wingTabBtn}
                >
                  Cancel
                </button>
                <button type="submit" disabled={joinBusy} className="cuec-btn cuec-btn-primary">
                  <UserPlus style={{ width: '0.95rem', height: '0.95rem' }} />
                  <span>{joinBusy ? 'Submitting...' : 'Submit Club Join Request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {approvalModalOpen && isEventController && (
        <div className="cuec-modal-backdrop" onClick={() => setApprovalModalOpen(false)}>
          <div className={styles.modalCard} style={{ maxWidth: '44rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <div className={styles.kicker}>Controller Approval Queue</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  {currentClub.name} · Pending Member Requests
                </h3>
              </div>
              <button type="button" onClick={() => setApprovalModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: '0.75rem', top: '0.65rem', width: '0.9rem', height: '0.9rem', color: '#a3a3a3' }} />
                <input
                  type="text"
                  value={approvalSearch}
                  onChange={(e) => setApprovalSearch(e.target.value)}
                  placeholder="Search student name or ID..."
                  className="cuec-input"
                  style={{ paddingLeft: '2.1rem' }}
                />
              </div>
              <select
                value={approvalWingFilter}
                onChange={(e) => setApprovalWingFilter(e.target.value)}
                className="cuec-select"
              >
                <option value="all">All Wings in {currentClub.shortName}</option>
                {wings.map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.listStack}>
              {filteredModalApps.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#737373', fontSize: '0.85rem' }}>
                  No pending club membership requests matching this filter.
                </div>
              ) : (
                filteredModalApps.map((app) => (
                  <div key={app.id} className={styles.activityRow} style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 16rem' }}>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                        {app.applicantName}{' '}
                        <span className="font-mono" style={{ fontSize: '0.75rem', color: '#D40000' }}>
                          ({app.studentId})
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#737373' }}>
                        {app.department} · {app.currentSemester} · Wing:{' '}
                        <strong>{app.targetWing.replace('_', ' ').toUpperCase()}</strong>
                      </div>
                      {app.statementOfIntent && (
                        <p style={{ fontSize: '0.78rem', marginTop: '0.35rem', color: '#525252' }}>
                          &ldquo;{app.statementOfIntent}&rdquo;
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        disabled={approvalBusy}
                        onClick={() => handleApprove(app.id)}
                        className="cuec-btn cuec-btn-primary"
                        style={{ padding: '0.45rem 0.85rem' }}
                      >
                        <Check style={{ width: '0.85rem', height: '0.85rem' }} />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={approvalBusy}
                        onClick={() => handleReject(app.id)}
                        className={styles.wingTabBtn}
                        style={{ padding: '0.45rem 0.85rem' }}
                      >
                        <X style={{ width: '0.85rem', height: '0.85rem' }} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
