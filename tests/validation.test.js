import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeString,
  sanitizePlainObject,
  isValidEmail,
  isValidImageUrl,
  getClubForWing,
  hashPassword,
  verifyPassword
} from '../backend/src/utils/validators.js';
import {
  validateEventForm,
  validateEventRegistration,
  validateNoticeForm,
  isValidImageUrl as isValidFrontendImageUrl
} from '../frontend/js/validation.js';

test('sanitizeString trims and truncates overly long text', () => {
  assert.equal(sanitizeString('  City University  '), 'City University');
  assert.equal(sanitizeString('abcdef', 3), 'abc');
  assert.equal(sanitizeString(12345), '');
});

test('sanitizePlainObject strips MongoDB operator keys, dotted keys, and prototype keys', () => {
  const malicious = JSON.parse(
    '{"title":"Hackathon","$where":"1===1","user.role":"administrator","__proto__":{"polluted":true},"nested":{"$ne":"","safe":"ok"}}'
  );
  const cleaned = sanitizePlainObject(malicious);

  assert.equal(cleaned.title, 'Hackathon');
  assert.equal(Object.hasOwn(cleaned, '$where'), false);
  assert.equal(Object.hasOwn(cleaned, 'user.role'), false);
  assert.equal(Object.hasOwn(cleaned, '__proto__'), false);
  assert.deepEqual(cleaned.nested, { safe: 'ok' });
});

test('isValidEmail validates university and personal email addresses', () => {
  assert.equal(isValidEmail('student@cityuniversity.edu'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('missing@domain'), false);
});

test('isValidImageUrl permits safe paths and blocks scriptable protocols', () => {
  assert.equal(isValidImageUrl('/images/programming.jpg'), true);
  assert.equal(isValidImageUrl('https://cityuniversity.edu.bd/banner.png'), true);
  assert.equal(isValidImageUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isValidImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidImageUrl('data:text/html,<script>alert(1)</script>'), false);

  assert.equal(isValidFrontendImageUrl('/images/tour.jpg'), true);
  assert.equal(isValidFrontendImageUrl('javascript:alert(1)'), false);
});

test('getClubForWing maps all 6 wings to CUCC or CUEC clubs', () => {
  assert.equal(getClubForWing('programming'), 'computer_club');
  assert.equal(getClubForWing('cyber_security'), 'computer_club');
  assert.equal(getClubForWing('research'), 'computer_club');
  assert.equal(getClubForWing('sports'), 'events_and_clubs');
  assert.equal(getClubForWing('cultural'), 'events_and_clubs');
  assert.equal(getClubForWing('tour'), 'events_and_clubs');
});

test('hashPassword and verifyPassword securely validate scrypt digests', () => {
  const digest = hashPassword('cuec-secure-pass');
  assert.ok(digest.includes(':'));
  assert.equal(verifyPassword('cuec-secure-pass', digest), true);
  assert.equal(verifyPassword('wrong-password', digest), false);
});

test('frontend form validators enforce required event, registration, and notice fields', () => {
  assert.equal(
    validateEventForm({ title: '', date: '2026-12-01', venue: 'Lab 402', capacity: 50 }),
    'Event title is required.'
  );
  assert.equal(
    validateEventForm({ title: 'Tech Fest', date: '2026-12-01', venue: 'Lab 402', capacity: 0 }),
    'Capacity must be at least 1 seat.'
  );
  assert.equal(
    validateEventForm({ title: 'Tech Fest', date: '2026-12-01', venue: 'Lab 402', capacity: 80 }),
    null
  );

  assert.equal(
    validateEventRegistration({ userName: 'Nafis', studentId: 'CU-23-CSE-188', email: 'bad' }),
    'Please enter a valid university or personal email.'
  );
  assert.equal(
    validateEventRegistration({
      userName: 'Nafis Fuad',
      studentId: 'CU-23-CSE-188',
      email: 'student@cityuniversity.edu'
    }),
    null
  );

  assert.equal(validateNoticeForm({ title: 'Circular', content: '' }), 'Notice content is required.');
  assert.equal(validateNoticeForm({ title: 'Circular', content: 'Updated schedule' }), null);
});
