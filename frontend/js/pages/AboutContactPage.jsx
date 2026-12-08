import React, { useState } from 'react';
import { MapPin, Phone, Mail, CheckCircle2 } from 'lucide-react';
import styles from './AboutContactPage.module.css';

export function AboutContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <span className={styles.kicker}>Campus Directorate</span>
        <h1 className={styles.title}>City University Events &amp; Clubs</h1>
        <p style={{ fontSize: '0.875rem', lineHeight: 1.65, color: '#525252' }}>
          Reach out to the CUEC Event Committee for venue bookings, event sponsorship, inter-university
          invitations, or student ticket pass verification.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <MapPin style={{ width: '1rem', height: '1rem', color: '#D40000' }} />
            <span>Permanent Campus, Khagan, Birulia, Savar, Dhaka</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Phone style={{ width: '1rem', height: '1rem', color: '#D40000' }} />
            <span>+880 2-9876543 (Ext. 201 / 305)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Mail style={{ width: '1rem', height: '1rem', color: '#D40000' }} />
            <span>events.club@cityuniversity.edu</span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <span className={styles.kicker}>Send Event Inquiry</span>
        <h2 className={styles.title}>Contact Event Office</h2>
        {sent && (
          <div style={{ padding: '0.75rem', borderRadius: '0.625rem', backgroundColor: '#ecfdf5', color: '#065f46', fontSize: '0.8125rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <CheckCircle2 style={{ width: '1rem', height: '1rem' }} />
            <span>Your event inquiry has been recorded!</span>
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Full Name"
            required
            className="cuec-input"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your University Email"
            required
            className="cuec-input"
          />
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your question about an upcoming campus event..."
            required
            className="cuec-textarea"
          />
          <button type="submit" className="cuec-btn cuec-btn-primary">
            Submit Inquiry
          </button>
        </form>
      </div>
    </div>
  );
}
