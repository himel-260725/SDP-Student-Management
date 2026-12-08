import React, { useState } from 'react';
import { X, Shield, UserPlus, ArrowLeft, UserCheck } from 'lucide-react';
import { useAuth } from '../auth.js';
import { isValidEmail } from '../validation.js';
import styles from './AuthModal.module.css';

const ROLE_CONFIG = {
  controller_events: {
    label: 'Events Controller',
    placeholder: 'controller.events@cityuniversity.edu',
    scope: 'controller'
  }
};

const isDisallowedSignInUser = (u) =>
  u?.role === 'administrator' || u?.role === 'controller';

export function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const { login, register, claimControllerPassword, applyAsController, logout, loading } =
    useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'role-login' | 'claim-password' | 'controller-apply'
  const [selectedRoleKey, setSelectedRoleKey] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [batch, setBatch] = useState('60th Batch');
  const [assignedWing, setAssignedWing] = useState('sports');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const selectedRole = selectedRoleKey ? ROLE_CONFIG[selectedRoleKey] : null;

  const resetAndSwitch = (nextMode, roleKey = null) => {
    setMode(nextMode);
    setSelectedRoleKey(roleKey);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setSuccessMsg('');
  };

  const completeAuth = (loggedUser) => {
    setError('');
    setSuccessMsg('');
    setPassword('');
    setConfirmPassword('');
    setMode('login');
    setSelectedRoleKey(null);
    onAuthSuccess?.(loggedUser);
    onClose();
  };

  const handleClose = () => {
    resetAndSwitch('login');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'login') {
      const res = await login(email.trim(), password);
      if (res.success && res.user) {
        if (isDisallowedSignInUser(res.user)) {
          logout();
          setError(
            'Clubs Controller and Administrator sign-in are disabled. Please sign in as a Student or Events Controller.'
          );
          return;
        }
        completeAuth(res.user);
      } else if (res.requiresPasswordSetup) {
        setSelectedRoleKey('controller_events');
        setMode('claim-password');
        setConfirmPassword('');
        setError('');
        setSuccessMsg(
          'First-time setup: confirm your chosen password below to activate and lock this controller account.'
        );
      } else {
        setError(res.message || 'Sign in failed.');
      }
      return;
    }

    if (mode === 'role-login') {
      if (!password.trim()) {
        setError('Email and password are required to sign in.');
        return;
      }
      const scope = selectedRole?.scope === 'controller' ? 'controller' : undefined;
      const res = await login(email.trim(), password, scope);
      if (res.success && res.user) {
        if (isDisallowedSignInUser(res.user)) {
          logout();
          setError(
            'Clubs Controller and Administrator sign-in are disabled. Please sign in as a Student or Events Controller.'
          );
          return;
        }
        completeAuth(res.user);
      } else if (res.requiresPasswordSetup) {
        setMode('claim-password');
        setConfirmPassword('');
        setError('');
        setSuccessMsg(
          'First-time setup: confirm your chosen password below to activate and lock this controller account.'
        );
      } else {
        setError(res.message || 'Login failed. Check your email and password.');
      }
      return;
    }

    if (mode === 'claim-password') {
      if (!password || password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const res = await claimControllerPassword(email.trim(), password);
      if (res.success && res.user) {
        if (isDisallowedSignInUser(res.user)) {
          logout();
          setError(
            'Clubs Controller and Administrator sign-in are disabled. Please sign in as a Student or Events Controller.'
          );
          return;
        }
        completeAuth(res.user);
      } else {
        setError(res.message || 'Unable to set controller password.');
      }
      return;
    }

    if (mode === 'controller-apply') {
      if (!name.trim() || !studentId.trim()) {
        setError('Full name and Student/Faculty ID are required.');
        return;
      }
      if (!password || password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }

      const res = await applyAsController({
        name: name.trim(),
        email: email.trim(),
        studentId: studentId.trim(),
        department,
        assignedWing,
        reason: reason.trim(),
        password
      });
      if (res.success) {
        setSuccessMsg(
          res.message ||
            'Application submitted! Sent to the Controller Dashboard for approval.'
        );
        setName('');
        setStudentId('');
        setEmail('');
        setPassword('');
        setReason('');
      } else {
        setError(res.message || 'Unable to submit controller application.');
      }
      return;
    }

    if (!name.trim() || !studentId.trim()) {
      setError('Full name and Student ID are required.');
      return;
    }
    if (password && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    const res = await register({
      name: name.trim(),
      email: email.trim(),
      studentId: studentId.trim(),
      department,
      batch: batch.trim() || '60th Batch',
      password
    });
    if (res.success && res.user) {
      completeAuth(res.user);
    } else {
      setError(res.message || 'Sign up failed.');
    }
  };

  return (
    <div className={styles.backdrop} onClick={handleClose}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h3 className={styles.headerTitle}>
              {mode === 'register' ? 'Create New Account' : 'CUEC Portal Sign In'}
            </h3>
            <p className={styles.headerSub}>Students &amp; Event Controllers · City University</p>
          </div>
          <button type="button" onClick={handleClose} className={styles.closeBtn} aria-label="Close">
            <X style={{ width: '1rem', height: '1rem' }} />
          </button>
        </div>

        <div className={styles.body}>
          {mode === 'register' && (
            <div className={styles.roleBanner}>
              <UserPlus style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0 }} />
              <span>Create New Student Account</span>
            </div>
          )}

          {mode === 'role-login' && selectedRole && (
            <div className={styles.roleBanner}>
              <Shield style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0 }} />
              <span>{selectedRole.label} — Enter Email &amp; Password</span>
            </div>
          )}

          {mode === 'claim-password' && (
            <div className={styles.roleBanner}>
              <Shield style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0 }} />
              <span>{selectedRole?.label || 'Controller'} — First-Time Password Setup</span>
            </div>
          )}

          {mode === 'controller-apply' && (
            <div className={styles.roleBanner}>
              <UserPlus style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0 }} />
              <span>Apply as a Controller</span>
            </div>
          )}

          {error && <div className={styles.errorBox}>{error}</div>}
          {successMsg && <div className={styles.successBox}>{successMsg}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            {(mode === 'register' || mode === 'controller-apply') && (
              <>
                <div>
                  <label className={styles.fieldLabel}>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="cuec-input"
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label className={styles.fieldLabel}>
                      {mode === 'controller-apply' ? 'Student / Faculty ID' : 'Student ID'}
                    </label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="Enter your ID"
                      className="cuec-input"
                    />
                  </div>
                  {mode === 'register' ? (
                    <div>
                      <label className={styles.fieldLabel}>Batch</label>
                      <input
                        type="text"
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                        placeholder="e.g. 60th Batch"
                        className="cuec-input"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className={styles.fieldLabel}>Preferred Wing</label>
                      <select
                        value={assignedWing}
                        onChange={(e) => setAssignedWing(e.target.value)}
                        className="cuec-select"
                      >
                        <option value="sports">Sports Club</option>
                        <option value="cultural">Cultural Club</option>
                        <option value="tour">Tour &amp; Picnic Club</option>
                      </select>
                    </div>
                  )}
                </div>
                <div>
                  <label className={styles.fieldLabel}>Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="cuec-select"
                  >
                    <option>Computer Science &amp; Engineering</option>
                    <option>Business Administration (BBA)</option>
                    <option>Electrical &amp; Electronic Engineering (EEE)</option>
                    <option>English Language &amp; Literature</option>
                    <option>Law &amp; Human Rights</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className={styles.fieldLabel}>
                {(mode === 'role-login' || mode === 'claim-password') && selectedRole
                  ? `${selectedRole.label} Email`
                  : mode === 'register' || mode === 'controller-apply'
                  ? 'University Email'
                  : 'Student Email'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={mode === 'claim-password'}
                placeholder={
                  mode === 'role-login' && selectedRole
                    ? selectedRole.placeholder
                    : 'student@cityuniversity.edu'
                }
                className="cuec-input"
              />
            </div>

            <div>
              <label className={styles.fieldLabel}>
                Password{' '}
                {mode === 'role-login'
                  ? '(required)'
                  : mode === 'login'
                  ? '(for registered accounts)'
                  : '(min 6 characters)'}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="cuec-input"
              />
            </div>

            {mode === 'claim-password' && (
              <div>
                <label className={styles.fieldLabel}>Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password to activate account"
                  className="cuec-input"
                />
              </div>
            )}

            {mode === 'controller-apply' && (
              <div>
                <label className={styles.fieldLabel}>Experience / Reason</label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe your event organizing experience..."
                  className="cuec-textarea"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="cuec-btn cuec-btn-primary"
              style={{ width: '100%' }}
            >
              {loading
                ? 'Connecting...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Sign Up'
                : mode === 'role-login'
                ? `Sign In as ${selectedRole?.label || 'Account'}`
                : mode === 'claim-password'
                ? 'Activate & Sign In'
                : 'Submit Controller Application'}
            </button>
          </form>

          {mode === 'login' && (
            <div className={styles.createAccountRow}>
              <span>Don&apos;t have an account?</span>
              <button
                type="button"
                onClick={() => resetAndSwitch('register')}
                className={styles.createAccountBtn}
              >
                Create New Account
              </button>
            </div>
          )}

          <div className={styles.demoSection}>
            {mode === 'login' ? (
              <>
                <div className={styles.demoLabel}>Management &amp; Controller Sign In</div>
                <div className={styles.demoGrid}>
                  <button
                    type="button"
                    onClick={() => {}}
                    aria-disabled="true"
                    className={`${styles.demoBtn} ${styles.demoBtnEmerald}`}
                  >
                    <UserCheck className={styles.demoIconEmerald} style={{ width: '1rem', height: '1rem' }} />
                    <span className={styles.demoTitle}>Events Controller</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {}}
                    aria-disabled="true"
                    className={`${styles.demoBtn} ${styles.demoBtnAmber}`}
                  >
                    <UserCheck className={styles.demoIconAmber} style={{ width: '1rem', height: '1rem' }} />
                    <span className={styles.demoTitle}>Clubs Controller</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {}}
                    aria-disabled="true"
                    className={`${styles.demoBtn} ${styles.demoBtnRed}`}
                  >
                    <Shield className={styles.demoIconRed} style={{ width: '1rem', height: '1rem' }} />
                    <span className={styles.demoTitle}>Administrator</span>
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => resetAndSwitch('login')}
                  className={styles.backBtn}
                >
                  <ArrowLeft style={{ width: '0.85rem', height: '0.85rem' }} />
                  <span>Back to Sign In</span>
                </button>
                {mode === 'role-login' && (
                  <button
                    type="button"
                    onClick={() => resetAndSwitch('controller-apply')}
                    className={styles.backBtn}
                  >
                    <UserPlus style={{ width: '0.85rem', height: '0.85rem' }} />
                    <span>Apply as a Controller</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
