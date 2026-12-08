import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  UserPlus,
  Ticket,
  Bell,
  Layers,
  ArrowRight,
  Lock,
  X,
  Activity
} from 'lucide-react';
import { useAuth } from '../auth.js';
import { api } from '../api.js';
import { getClubLabel, getWingLabel } from '../utils.js';
import styles from './StudentDashboard.module.css';

export function StudentDashboard({
  clubs = [],
  clubApplications = [],
  events = [],
  announcements = [],
  onApplicationAdded,
  onRefreshData,
  onSelectWing,
  onSelectEvent,
  onOpenTicket,
  onGoToClubs,
  onGoToEvents,
  openAuthModal
}) {
  const { user } = useAuth();
  const isStudent = user?.role === 'user';

  const [activeTab, setActiveTab] = useState('overview');
  const [activityWingFilter, setActivityWingFilter] = useState('all');
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [selectedJoinWing, setSelectedJoinWing] = useState('');
  const [semester, setSemester] = useState(user?.semester || '4th Semester');
  const [statement, setStatement] = useState('');
  const [experience, setExperience] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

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

  const allWings = useMemo(() => {
    return (clubs || []).flatMap((club) =>
      (club.wings || []).map((w) => ({
        ...w,
        clubId: w.clubId || club.id,
        clubName: club.name
      }))
    );
  }, [clubs]);

  const wingBySlug = useMemo(() => {
    const map = {};
    allWings.forEach((w) => {
      map[w.slug] = w;
    });
    return map;
  }, [allWings]);

  // All club wing registrations belonging to the signed-in student
  const myClubApps = useMemo(() => {
    if (!user) return [];
    const emailLower = String(user.email || '').toLowerCase();
    const filtered = (clubApplications || []).filter(
      (app) =>
        app.userId === user.id ||
        String(app.applicantEmail || '').toLowerCase() === emailLower ||
        (user.studentId && app.studentId === user.studentId)
    );

    // If the student profile has a pre-assigned wing without an application row, represent it cleanly
    if (user.assignedWing && !filtered.some((a) => a.targetWing === user.assignedWing)) {
      const wingMeta = wingBySlug[user.assignedWing];
      if (wingMeta) {
        filtered.unshift({
          id: `mem-profile-${user.assignedWing}`,
          userId: user.id,
          applicantName: user.name,
          applicantEmail: user.email,
          studentId: user.studentId,
          department: user.department,
          currentSemester: user.semester || 'Active Member',
          targetClub: wingMeta.clubId,
          targetWing: user.assignedWing,
          statementOfIntent: 'Official wing membership linked to student profile.',
          status: 'approved',
          adminNotes: 'Active university wing member.',
          submittedAt: user.joinedAt || new Date().toISOString()
        });
      }
    }

    return filtered;
  }, [clubApplications, user, wingBySlug]);

  const joinedApps = useMemo(
    () => myClubApps.filter((a) => a.status === 'approved'),
    [myClubApps]
  );

  const pendingApps = useMemo(
    () => myClubApps.filter((a) => a.status === 'pending'),
    [myClubApps]
  );

  // Set of wings and parent clubs the student is joined in or registered for
  const myWingSlugs = useMemo(
    () => Array.from(new Set(myClubApps.map((a) => a.targetWing).filter(Boolean))),
    [myClubApps]
  );

  const joinedWingSlugs = useMemo(
    () => Array.from(new Set(joinedApps.map((a) => a.targetWing).filter(Boolean))),
    [joinedApps]
  );

  const myClubIds = useMemo(
    () => Array.from(new Set(myClubApps.map((a) => a.targetClub).filter(Boolean))),
    [myClubApps]
  );

  // Student's event registrations across all campus events
  const myEventRegistrations = useMemo(() => {
    if (!user) return [];
    const emailLower = String(user.email || '').toLowerCase();
    const list = [];
    (events || []).forEach((evt) => {
      const match = (evt.registrations || []).find(
        (r) =>
          r.userId === user.id ||
          String(r.email || '').toLowerCase() === emailLower ||
          (user.studentId && r.studentId === user.studentId)
      );
      if (match) {
        list.push({ event: evt, registration: match });
      }
    });
    return list;
  }, [events, user]);

  // Activities strictly for the clubs/wings the student is joined in or registered for
  const activeActivitySlugs = useMemo(() => {
    if (activityWingFilter !== 'all') return [activityWingFilter];
    return myWingSlugs;
  }, [activityWingFilter, myWingSlugs]);

  const activeWingObjects = useMemo(
    () => activeActivitySlugs.map((slug) => wingBySlug[slug]).filter(Boolean),
    [activeActivitySlugs, wingBySlug]
  );

  const myClubEvents = useMemo(() => {
    if (activeActivitySlugs.length === 0) return [];
    const allowedClubIds = new Set(
      activeActivitySlugs.map((s) => wingBySlug[s]?.clubId).filter(Boolean)
    );
    return (events || []).filter(
      (evt) =>
        activeActivitySlugs.includes(evt.wingSlug) ||
        (activityWingFilter === 'all' && allowedClubIds.has(evt.clubId) && myWingSlugs.includes(evt.wingSlug))
    );
  }, [events, activeActivitySlugs, activityWingFilter, wingBySlug, myWingSlugs]);

  const myClubNotices = useMemo(() => {
    if (myClubIds.length === 0) return [];
    const targetClubIds =
      activityWingFilter === 'all'
        ? myClubIds
        : [wingBySlug[activityWingFilter]?.clubId].filter(Boolean);
    return (announcements || []).filter(
      (ann) => ann.clubId === 'all' || targetClubIds.includes(ann.clubId)
    );
  }, [announcements, myClubIds, activityWingFilter, wingBySlug]);

  const totalActivitiesCount = useMemo(() => {
    const wingProgramCount = myWingSlugs.reduce(
      (sum, slug) => sum + (wingBySlug[slug]?.keyActivities?.length || 0),
      0
    );
    return wingProgramCount + myClubEvents.length;
  }, [myWingSlugs, wingBySlug, myClubEvents.length]);

  // Wings available to join (excluding already pending or approved wings)
  const availableWingsToJoin = useMemo(() => {
    const blocked = new Set(
      myClubApps
        .filter((a) => a.status === 'approved' || a.status === 'pending')
        .map((a) => a.targetWing)
    );
    return allWings.filter((w) => !blocked.has(w.slug));
  }, [allWings, myClubApps]);

  const openJoinClubModal = () => {
    const firstAvailable = availableWingsToJoin[0]?.slug || '';
    setSelectedJoinWing(firstAvailable);
    setStatement('');
    setExperience('');
    setJoinModalOpen(true);
  };

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    if (!isStudent || !selectedJoinWing) return;
    const wingMeta = wingBySlug[selectedJoinWing];
    setBusy(true);
    try {
      const res = await api.submitClubApplication({
        targetClub: wingMeta?.clubId,
        targetWing: selectedJoinWing,
        currentSemester: semester,
        statementOfIntent:
          statement.trim() || `Interested in participating in ${wingMeta?.name || selectedJoinWing}.`,
        experience: experience.trim()
      });
      if (res.success && res.application) {
        onApplicationAdded?.(res.application);
        setJoinModalOpen(false);
        setFeedback({
          type: 'success',
          text:
            res.message ||
            `Registration submitted for ${getWingLabel(selectedJoinWing)}! Status is now Pending.`
        });
        onRefreshData?.();
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Could not submit club registration.'
      });
    } finally {
      setBusy(false);
    }
  };

  if (!isStudent) {
    return (
      <div className={styles.page}>
        <div className={styles.noticeCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: '#D40000' }}>
            <Lock style={{ width: '1.1rem', height: '1.1rem' }} />
            <span>Student Sign-In Required</span>
          </div>
          <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
            The Student Dashboard is only visible when signed in with a student account. Sign in to
            view your joined clubs, pending approvals, club registrations, and club activities.
          </p>
          <button type="button" onClick={openAuthModal} className="cuec-btn cuec-btn-primary">
            Sign In as Student
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>
            CUEC Student Portal · {user.studentId}
          </span>
          <h1 className={styles.title}>Student Dashboard</h1>
          <p className={styles.subtitle}>
            {user.name} · {user.department} · {user.batch || user.semester}. View your joined
            clubs, registered clubs, pending approvals, and activities from your clubs.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            onClick={onGoToEvents}
            className={styles.secondaryBtn}
          >
            <Calendar style={{ width: '0.95rem', height: '0.95rem' }} />
            <span>Browse Events</span>
          </button>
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

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Joined Clubs</div>
          <div className={styles.statValue}>{joinedApps.length}</div>
          <div className={styles.statHint}>Approved wing memberships</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Registered Clubs</div>
          <div className={styles.statValue}>{myClubApps.length}</div>
          <div className={styles.statHint}>Total club wing registrations</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Pending Clubs</div>
          <div className={styles.statValue}>{pendingApps.length}</div>
          <div className={styles.statHint}>Awaiting controller approval</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>My Club Activities</div>
          <div className={styles.statValue}>{totalActivitiesCount}</div>
          <div className={styles.statHint}>Programs &amp; events in your clubs</div>
        </div>
      </div>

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
          onClick={() => setActiveTab('joined')}
          className={`${styles.tabBtn} ${activeTab === 'joined' ? styles.tabBtnActive : ''}`}
        >
          <CheckCircle2 style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Joined Clubs ({joinedApps.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('registered')}
          className={`${styles.tabBtn} ${activeTab === 'registered' ? styles.tabBtnActive : ''}`}
        >
          <Layers style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Registered Clubs ({myClubApps.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pending')}
          className={`${styles.tabBtn} ${activeTab === 'pending' ? styles.tabBtnActive : ''}`}
        >
          <Clock style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Pending ({pendingApps.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('activities')}
          className={`${styles.tabBtn} ${activeTab === 'activities' ? styles.tabBtnActive : ''}`}
        >
          <Activity style={{ width: '0.9rem', height: '0.9rem' }} />
          <span>Club Activities ({totalActivitiesCount})</span>
        </button>
      </div>

      {(activeTab === 'overview' || activeTab === 'joined' || activeTab === 'pending') && (
        <div className={activeTab === 'overview' ? styles.twoColGrid : styles.listStack}>
          {(activeTab === 'overview' || activeTab === 'joined') && (
            <section className={styles.panelCard}>
              <div className={styles.panelHeader}>
                <div>
                  <h2 className={styles.panelTitle}>Joined Clubs ({joinedApps.length})</h2>
                  <p className={styles.panelDesc}>
                    Clubs and specialized wings where your membership is officially approved.
                  </p>
                </div>
              </div>

              {joinedApps.length === 0 ? (
                <div className={styles.emptyState}>
                  <p>You have not joined any approved club wing yet.</p>
                  <button
                    type="button"
                    onClick={availableWingsToJoin.length > 0 ? openJoinClubModal : onGoToClubs}
                    className="cuec-btn cuec-btn-primary"
                  >
                    <UserPlus style={{ width: '0.9rem', height: '0.9rem' }} />
                    <span>Apply to Join a Club</span>
                  </button>
                </div>
              ) : (
                <div className={styles.listStack}>
                  {joinedApps.map((app) => {
                    const wing = wingBySlug[app.targetWing];
                    return (
                      <div key={app.id} className={styles.itemRow}>
                        <div className={styles.itemMain}>
                          <img
                            src={wing?.bannerUrl || '/images/programming.jpg'}
                            alt={getWingLabel(app.targetWing)}
                            className={styles.itemThumb}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div className={styles.itemMeta}>
                              <span>{getClubLabel(app.targetClub)}</span>
                              <span aria-hidden="true">·</span>
                              <span className={`${styles.statusText} ${styles.statusApproved}`}>
                                <CheckCircle2 style={{ width: '0.8rem', height: '0.8rem' }} />
                                <span>Joined / Approved</span>
                              </span>
                            </div>
                            <div className={styles.itemTitle}>
                              {wing?.name || getWingLabel(app.targetWing)}
                            </div>
                            {wing && (
                              <div className={styles.itemSub}>
                                <span>{wing.weeklySchedule}</span>
                                <span aria-hidden="true"> · </span>
                                <span>{wing.roomLocation}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            onClick={() => {
                              setActivityWingFilter(app.targetWing);
                              setActiveTab('activities');
                            }}
                            className={styles.iconActionBtn}
                          >
                            <Activity style={{ width: '0.8rem', height: '0.8rem' }} />
                            <span>Activities</span>
                          </button>
                          {wing && (
                            <button
                              type="button"
                              onClick={() => onSelectWing?.(wing)}
                              className={styles.iconActionBtn}
                            >
                              <span>Wing Page</span>
                              <ArrowRight style={{ width: '0.8rem', height: '0.8rem' }} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {(activeTab === 'overview' || activeTab === 'pending') && (
            <section className={styles.panelCard}>
              <div className={styles.panelHeader}>
                <div>
                  <h2 className={styles.panelTitle}>
                    Pending Club Requests ({pendingApps.length})
                  </h2>
                  <p className={styles.panelDesc}>
                    Club membership registrations currently waiting for Event Controller approval.
                  </p>
                </div>
              </div>

              {pendingApps.length === 0 ? (
                <div className={styles.emptyState}>
                  <p>No club membership requests are currently pending.</p>
                  {availableWingsToJoin.length > 0 && (
                    <button
                      type="button"
                      onClick={openJoinClubModal}
                      className={styles.iconActionBtn}
                    >
                      <UserPlus style={{ width: '0.85rem', height: '0.85rem' }} />
                      <span>Register for Another Club</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className={styles.listStack}>
                  {pendingApps.map((app) => {
                    const wing = wingBySlug[app.targetWing];
                    return (
                      <div key={app.id} className={styles.itemRow}>
                        <div className={styles.itemMain}>
                          <img
                            src={wing?.bannerUrl || '/images/cultural.jpg'}
                            alt={getWingLabel(app.targetWing)}
                            className={styles.itemThumb}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div className={styles.itemMeta}>
                              <span>{getClubLabel(app.targetClub)}</span>
                              <span aria-hidden="true">·</span>
                              <span className={`${styles.statusText} ${styles.statusPending}`}>
                                <Clock style={{ width: '0.8rem', height: '0.8rem' }} />
                                <span>Pending Approval</span>
                              </span>
                            </div>
                            <div className={styles.itemTitle}>
                              {wing?.name || getWingLabel(app.targetWing)}
                            </div>
                            <div className={styles.itemSub}>
                              Submitted{' '}
                              <span className="font-mono">
                                {app.submittedAt
                                  ? new Date(app.submittedAt).toLocaleDateString()
                                  : 'Recently'}
                              </span>
                              {app.currentSemester ? ` · ${app.currentSemester}` : ''}
                            </div>
                            {app.statementOfIntent && (
                              <div className={styles.itemSub}>
                                &ldquo;{app.statementOfIntent}&rdquo;
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {(activeTab === 'overview' || activeTab === 'registered') && (
        <section className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                Registered Clubs &amp; Event Passes ({myClubApps.length} Clubs ·{' '}
                {myEventRegistrations.length} Events)
              </h2>
              <p className={styles.panelDesc}>
                Complete history of clubs you have registered for and campus events where you hold a
                registration pass.
              </p>
            </div>
            {availableWingsToJoin.length > 0 && (
              <button
                type="button"
                onClick={openJoinClubModal}
                className={styles.iconActionBtn}
              >
                <UserPlus style={{ width: '0.85rem', height: '0.85rem' }} />
                <span>Register New Club</span>
              </button>
            )}
          </div>

          {myClubApps.length === 0 ? (
            <div className={styles.emptyState}>
              <p>You have not registered for any club wing yet.</p>
              <button
                type="button"
                onClick={availableWingsToJoin.length > 0 ? openJoinClubModal : onGoToClubs}
                className="cuec-btn cuec-btn-primary"
              >
                Register for a Club
              </button>
            </div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Club Wing</th>
                    <th>Parent Body</th>
                    <th>Semester</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {myClubApps.map((app) => (
                    <tr key={app.id}>
                      <td style={{ fontWeight: 700 }}>{getWingLabel(app.targetWing)}</td>
                      <td>{getClubLabel(app.targetClub)}</td>
                      <td>{app.currentSemester || user.semester || '—'}</td>
                      <td className="font-mono">
                        {app.submittedAt
                          ? new Date(app.submittedAt).toLocaleDateString()
                          : '—'}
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
                          {app.status === 'approved' ? (
                            <CheckCircle2 style={{ width: '0.8rem', height: '0.8rem' }} />
                          ) : app.status === 'rejected' ? (
                            <XCircle style={{ width: '0.8rem', height: '0.8rem' }} />
                          ) : (
                            <Clock style={{ width: '0.8rem', height: '0.8rem' }} />
                          )}
                          <span>{app.status}</span>
                        </span>
                      </td>
                      <td style={{ fontSize: '0.76rem', color: '#737373' }}>
                        {app.adminNotes ||
                          (app.status === 'pending'
                            ? 'Awaiting controller review'
                            : '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {myEventRegistrations.length > 0 && (
            <div style={{ marginTop: '0.5rem' }}>
              <div className={styles.subHeading} style={{ marginBottom: '0.65rem' }}>
                <Ticket style={{ width: '0.9rem', height: '0.9rem', color: '#D40000' }} />
                <span>Registered Club Events &amp; Digital Passes ({myEventRegistrations.length})</span>
              </div>
              <div className={styles.listStack}>
                {myEventRegistrations.map(({ event: evt, registration: reg }) => (
                  <div key={reg.id} className={styles.itemRow}>
                    <div className={styles.itemMain}>
                      <img
                        src={evt.bannerUrl || '/images/programming.jpg'}
                        alt={evt.title}
                        className={styles.itemThumb}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div className={styles.itemMeta}>
                          <span>{getWingLabel(evt.wingSlug)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{reg.ticketCode}</span>
                          <span aria-hidden="true">·</span>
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
                        </div>
                        <div className={styles.itemTitle}>{evt.title}</div>
                        <div className={styles.itemSub}>
                          {evt.date} · {evt.time} · {evt.venue}
                        </div>
                      </div>
                    </div>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        onClick={() => onOpenTicket?.(evt, reg)}
                        className={styles.iconActionBtn}
                      >
                        <Ticket style={{ width: '0.85rem', height: '0.85rem' }} />
                        <span>View Pass</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {(activeTab === 'overview' || activeTab === 'activities') && (
        <section className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>My Club Activities &amp; Upcoming Schedule</h2>
              <p className={styles.panelDesc}>
                Weekly wing programs, upcoming events, and circulars for the clubs you have joined
                or registered for.
              </p>
            </div>
          </div>

          {myWingSlugs.length === 0 ? (
            <div className={styles.emptyState}>
              <p>
                Join or register for a club wing to unlock personalized club activities, weekly
                schedules, events, and notices here.
              </p>
              <button
                type="button"
                onClick={availableWingsToJoin.length > 0 ? openJoinClubModal : onGoToClubs}
                className="cuec-btn cuec-btn-primary"
              >
                <UserPlus style={{ width: '0.9rem', height: '0.9rem' }} />
                <span>Register for Your First Club</span>
              </button>
            </div>
          ) : (
            <>
              <div className={styles.wingFilterBar}>
                <button
                  type="button"
                  onClick={() => setActivityWingFilter('all')}
                  className={`${styles.wingChipBtn} ${
                    activityWingFilter === 'all' ? styles.wingChipBtnActive : ''
                  }`}
                >
                  All My Clubs ({myWingSlugs.length})
                </button>
                {myWingSlugs.map((slug) => {
                  const isJoined = joinedWingSlugs.includes(slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => setActivityWingFilter(slug)}
                      className={`${styles.wingChipBtn} ${
                        activityWingFilter === slug ? styles.wingChipBtnActive : ''
                      }`}
                    >
                      <span>{getWingLabel(slug)}</span>
                      <span>· {isJoined ? 'Joined' : 'Pending'}</span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.activitiesGrid}>
                <div className={styles.activitySubBlock}>
                  <div className={styles.subHeading}>
                    <Activity style={{ width: '0.9rem', height: '0.9rem', color: '#D40000' }} />
                    <span>Club Programs &amp; Weekly Activities</span>
                  </div>

                  {activeWingObjects.map((wing) => {
                    const isJoined = joinedWingSlugs.includes(wing.slug);
                    return (
                      <div key={wing.slug} className={styles.programCard}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flexWrap: 'wrap'
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: '#D40000' }}>
                              {getClubLabel(wing.clubId)} ·{' '}
                              {isJoined ? 'Joined Member' : 'Pending Registration'}
                            </div>
                            <div style={{ fontWeight: 800, fontSize: '1rem' }}>{wing.name}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectWing?.(wing)}
                            className={styles.iconActionBtn}
                          >
                            <span>Open Wing</span>
                            <ArrowRight style={{ width: '0.8rem', height: '0.8rem' }} />
                          </button>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '0.85rem',
                            fontSize: '0.76rem',
                            color: '#737373'
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Clock style={{ width: '0.8rem', height: '0.8rem', color: '#D40000' }} />
                            {wing.weeklySchedule}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <MapPin style={{ width: '0.8rem', height: '0.8rem', color: '#D40000' }} />
                            {wing.roomLocation}
                          </span>
                        </div>

                        <ul className={styles.programList}>
                          {(wing.keyActivities || []).map((act, idx) => (
                            <li key={idx} className={styles.programItem}>
                              <CheckCircle2
                                style={{
                                  width: '0.9rem',
                                  height: '0.9rem',
                                  color: '#D40000',
                                  flexShrink: 0,
                                  marginTop: '0.15rem'
                                }}
                              />
                              <span>{act}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                <div className={styles.activitySubBlock}>
                  <div className={styles.subHeading}>
                    <Calendar style={{ width: '0.9rem', height: '0.9rem', color: '#D40000' }} />
                    <span>Events &amp; Notices From Your Clubs</span>
                  </div>

                  {myClubEvents.length === 0 ? (
                    <div className={styles.emptyState}>
                      <p>No scheduled events found for the selected club wing.</p>
                    </div>
                  ) : (
                    myClubEvents.map((evt) => (
                      <div key={evt.id} className={styles.programCard}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '0.75rem'
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: '#D40000' }}>
                              {getWingLabel(evt.wingSlug)} · {evt.status.toUpperCase()}
                            </div>
                            <div style={{ fontWeight: 800, fontSize: '0.95rem', marginTop: '0.1rem' }}>
                              {evt.title}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#737373', marginTop: '0.2rem' }}>
                              <span className="font-mono">{evt.date}</span> · {evt.time} · {evt.venue}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectEvent?.(evt)}
                            className={styles.iconActionBtn}
                          >
                            <span>View Event</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}

                  {myClubNotices.length > 0 && (
                    <>
                      <div className={styles.subHeading} style={{ marginTop: '0.5rem' }}>
                        <Bell style={{ width: '0.9rem', height: '0.9rem', color: '#D40000' }} />
                        <span>Relevant Club Notices ({myClubNotices.length})</span>
                      </div>
                      {myClubNotices.slice(0, 4).map((ann) => (
                        <div key={ann.id} className={styles.programCard}>
                          <div style={{ fontSize: '11px', fontWeight: 700, color: '#D40000' }}>
                            {getClubLabel(ann.clubId)} · <span className="font-mono">{ann.date}</span>
                          </div>
                          <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{ann.title}</div>
                          <p style={{ fontSize: '0.76rem', color: '#737373', lineHeight: 1.5 }}>
                            {ann.content}
                          </p>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {joinModalOpen && (
        <div className="cuec-modal-backdrop" onClick={() => setJoinModalOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem'
              }}
            >
              <div>
                <div className={styles.kicker}>Student Club Registration</div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Register for a Club Wing</h3>
              </div>
              <button type="button" onClick={() => setJoinModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            <form
              onSubmit={handleJoinSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}
            >
              <div>
                <label
                  style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}
                >
                  Select Club Wing
                </label>
                <select
                  value={selectedJoinWing}
                  onChange={(e) => setSelectedJoinWing(e.target.value)}
                  className="cuec-select"
                  required
                >
                  {availableWingsToJoin.map((w) => (
                    <option key={w.slug} value={w.slug}>
                      {w.name} ({getClubLabel(w.clubId)})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label
                    style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}
                  >
                    Student ID
                  </label>
                  <input type="text" value={user.studentId} disabled className="cuec-input" />
                </div>
                <div>
                  <label
                    style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}
                  >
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
                <label
                  style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}
                >
                  Why do you want to join this club?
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
                <label
                  style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}
                >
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
                  className={styles.secondaryBtn}
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="cuec-btn cuec-btn-primary">
                  <UserPlus style={{ width: '0.95rem', height: '0.95rem' }} />
                  <span>{busy ? 'Submitting...' : 'Submit Club Registration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
