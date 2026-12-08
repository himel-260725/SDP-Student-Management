import React from 'react';
import { Home, Calendar, Layers, Bell, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../auth.js';
import styles from './MobileBottomNav.module.css';

export function MobileBottomNav({ activeTab, setActiveTab }) {
  const { user } = useAuth();
  const isStudent = user?.role === 'user';
  const items = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'clubs', label: 'Clubs', icon: Layers },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'announcements', label: 'Notice', icon: Bell },
    ...(isStudent ? [{ id: 'student-dashboard', label: 'My Clubs', icon: LayoutDashboard }] : [])
  ];

  return (
    <nav className={styles.nav} aria-label="Mobile Bottom Navigation Bar">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`${styles.itemBtn} ${isActive ? styles.itemBtnActive : ''}`}
          >
            <Icon style={{ width: '1.1rem', height: '1.1rem' }} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
