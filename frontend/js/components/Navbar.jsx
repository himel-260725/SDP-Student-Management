import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  ChevronDown,
  Calendar,
  Image as ImageIcon,
  Bell,
  Home,
  Layers,
  LogOut,
  LogIn,
  Search,
  LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../auth.js';
import styles from './Navbar.module.css';

export function Navbar({ activeTab, setActiveTab, openAuthModal, openSearchModal }) {
  const { user, logout } = useAuth();
  const isStudent = user?.role === 'user';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const profileWrapRef = useRef(null);

  useEffect(() => {
    if (!roleDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (profileWrapRef.current && !profileWrapRef.current.contains(e.target)) {
        setRoleDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setRoleDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [roleDropdownOpen]);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'clubs', label: 'Clubs', icon: Layers },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'announcements', label: 'Notice', icon: Bell }
  ];

  const handleNav = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const getEmailDisplayName = (email, fallbackName) => {
    const localPart = String(email || '').split('@')[0].trim();
    if (localPart) {
      const cleanedTokens = localPart
        .split(/[._-]+/)
        .map((part) => part.replace(/\d+/g, '').trim())
        .filter(Boolean);
      const base = cleanedTokens[0] || localPart.replace(/[^a-zA-Z]/g, '');
      if (base) {
        return base.charAt(0).toUpperCase() + base.slice(1).toLowerCase();
      }
    }
    const fallback = String(fallbackName || '').trim().split(/\s+/)[0];
    return fallback ? fallback.charAt(0).toUpperCase() + fallback.slice(1).toLowerCase() : 'User';
  };

  const displayName = user ? getEmailDisplayName(user.email, user.name) : 'Sign In';

  return (
    <header className={styles.header}>
      <div className={styles.mainBar}>
        <div className={styles.inner}>
          <div className={styles.brandLockup}>
            <a
              href="https://cityuniversity.ac.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.logoLink}
              title="Visit City University Official Website"
              aria-label="City University Official Website"
            >
              <img
                src="/city-university-logo.jpg"
                alt="City University Official Logo"
                className={styles.logoImg}
              />
            </a>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={styles.brandBtn}
              aria-label="CUEC Home"
            >
              <div className={styles.brandTitleRow}>
                <span className={styles.brandTitle}>CUEC</span>
                <span className={styles.portalTag}>Portal</span>
              </div>
              <span className={styles.brandSubtitle}>Events &amp; Clubs</span>
            </button>
          </div>

          <nav className={styles.desktopNav} aria-label="Main Navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  {item.label}
                </button>
              );
            })}
            {isStudent && (
              <button
                type="button"
                onClick={() => handleNav('student-dashboard')}
                className={`${styles.dashboardBtn} ${
                  activeTab === 'student-dashboard' ? styles.dashboardBtnActive : ''
                }`}
              >
                <LayoutDashboard style={{ width: '0.875rem', height: '0.875rem' }} />
                <span>Student Dashboard</span>
              </button>
            )}
          </nav>

          <div className={styles.actionCluster}>
            <button
              type="button"
              onClick={openSearchModal}
              className={styles.searchBtn}
              title="Search events, clubs, notices"
              aria-label="Search CUEC Portal"
            >
              <span className={styles.searchBtnLeft}>
                <Search style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0 }} />
                <span className={styles.searchBtnText}>Search events, clubs...</span>
              </span>
            </button>

            <div className={styles.profileWrap} ref={profileWrapRef}>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    openAuthModal();
                  } else {
                    setRoleDropdownOpen((prev) => !prev);
                  }
                }}
                className={styles.profileBtn}
                aria-expanded={user ? roleDropdownOpen : undefined}
              >
                {!user && <LogIn style={{ width: '0.8rem', height: '0.8rem' }} />}
                <span>{displayName}</span>
                {user && (
                  <ChevronDown
                    style={{
                      width: '0.8rem',
                      height: '0.8rem',
                      transform: roleDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.15s ease'
                    }}
                  />
                )}
              </button>

              {roleDropdownOpen && user && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.sessionLabel}>Active Portal Session</div>
                    <div className={styles.sessionName}>{user.name}</div>
                    <div className={styles.sessionEmail}>{user.email}</div>
                  </div>

                  <div className={styles.scopeDetails}>
                    <div className={styles.scopeRow}>
                      <span className={styles.scopeKey}>Role:</span>
                      <span className={styles.scopeValue}>{String(user.role).toUpperCase()}</span>
                    </div>
                    <div className={styles.scopeRow}>
                      <span className={styles.scopeKey}>ID:</span>
                      <span className={styles.scopeIdValue}>{user.studentId}</span>
                    </div>
                    <div className={styles.scopeRow}>
                      <span className={styles.scopeKey}>Department:</span>
                      <span className={styles.scopeValue}>{user.batch || user.department}</span>
                    </div>
                  </div>

                  <div className={styles.dropdownFooter}>
                    {isStudent && (
                      <button
                        type="button"
                        onClick={() => {
                          handleNav('student-dashboard');
                          setRoleDropdownOpen(false);
                        }}
                        className={styles.openDashboardBtn}
                      >
                        Open Student Dashboard
                      </button>
                    )}
                    <div className={styles.dropdownActions}>
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setRoleDropdownOpen(false);
                        }}
                        className={styles.signOutBtn}
                      >
                        <LogOut style={{ width: '0.875rem', height: '0.875rem' }} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={styles.hamburgerBtn}
              aria-label="Open Mobile Menu"
            >
              {mobileMenuOpen ? (
                <X style={{ width: '1.25rem', height: '1.25rem' }} />
              ) : (
                <Menu style={{ width: '1.25rem', height: '1.25rem' }} />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className={styles.mobileDrawer}>
          <div className={styles.mobileDrawerList}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`${styles.mobileNavItem} ${isActive ? styles.mobileNavItemActive : ''}`}
                >
                  <Icon style={{ width: '1rem', height: '1rem' }} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {isStudent && (
              <button
                type="button"
                onClick={() => handleNav('student-dashboard')}
                className={`${styles.mobileDashboardItem} ${
                  activeTab === 'student-dashboard' ? styles.mobileDashboardItemActive : ''
                }`}
              >
                <LayoutDashboard style={{ width: '1rem', height: '1rem' }} />
                <span>Student Dashboard</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
