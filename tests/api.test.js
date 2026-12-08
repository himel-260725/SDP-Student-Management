import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../backend/src/app.js';

let server;
let baseUrl;

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  process.env.USE_IN_MEMORY_DB = 'true';
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health and GET /api/stats return seeded portal status', async () => {
  const health = await request('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.success, true);
  assert.equal(health.data.database, 'in-memory-fallback');

  const stats = await request('/api/stats');
  assert.equal(stats.status, 200);
  assert.equal(stats.data.success, true);
  assert.ok(stats.data.stats.totalEvents >= 3);
  assert.ok(stats.data.stats.upcomingEvents >= 3);
  assert.equal(stats.data.stats.totalClubs, 2);
});

test('GET /api/events supports filtering by clubId and wingSlug', async () => {
  const all = await request('/api/events');
  assert.equal(all.status, 200);
  assert.ok(all.data.events.length >= 3);

  const sports = await request('/api/events?clubId=events_and_clubs&wingSlug=sports');
  assert.equal(sports.status, 200);
  assert.ok(sports.data.events.length >= 1);
  assert.ok(sports.data.events.every((evt) => evt.wingSlug === 'sports'));
});

test('RBAC blocks unauthenticated and student event creation, permits controller/admin CRUD', async () => {
  const unauthCreate = await request('/api/events', {
    method: 'POST',
    body: JSON.stringify({
      title: 'Unauthorized Event',
      date: '2026-12-20',
      venue: 'Room 101'
    })
  });
  assert.equal(unauthCreate.status, 401);

  const studentLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'student@cityuniversity.edu' })
  });
  assert.equal(studentLogin.status, 200);
  assert.ok(studentLogin.data.token);

  const studentCreate = await request('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentLogin.data.token}` },
    body: JSON.stringify({
      title: 'Student Attempted Event',
      date: '2026-12-20',
      venue: 'Room 101'
    })
  });
  assert.equal(studentCreate.status, 403);

  const unclaimedController = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'controller.events@cityuniversity.edu',
      password: 'ctrlSetupPass123',
      loginScope: 'controller'
    })
  });
  assert.equal(unclaimedController.status, 403);
  assert.equal(unclaimedController.data.requiresPasswordSetup, true);

  const controllerLogin = await request('/api/auth/claim-password', {
    method: 'POST',
    body: JSON.stringify({
      email: 'controller.events@cityuniversity.edu',
      password: 'ctrlSetupPass123'
    })
  });
  assert.equal(controllerLogin.status, 200);
  const adminToken = controllerLogin.data.token;
  assert.ok(adminToken);

  const secondClaim = await request('/api/auth/claim-password', {
    method: 'POST',
    body: JSON.stringify({
      email: 'controller.events@cityuniversity.edu',
      password: 'anotherPassword'
    })
  });
  assert.equal(secondClaim.status, 409);

  const badBanner = await request('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      title: 'XSS Banner Attempt',
      date: '2026-12-20',
      venue: 'Lab 402',
      bannerUrl: 'javascript:alert(1)'
    })
  });
  assert.equal(badBanner.status, 400);

  const created = await request('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      title: 'AI & Robotics Campus Meetup',
      wingSlug: 'programming',
      category: 'Workshop',
      date: '2026-12-22',
      venue: 'Software Lab 402',
      capacity: 120
    })
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.event.clubId, 'computer_club');

  const eventId = created.data.event.id;
  const updated = await request(`/api/events/${eventId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ venue: 'Central Auditorium', capacity: 250 })
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.event.venue, 'Central Auditorium');
  assert.equal(updated.data.event.capacity, 250);

  const removed = await request(`/api/events/${eventId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(removed.status, 200);
});

test('Event registration validates inputs, issues CUEC pass, blocks duplicates, and supports controller moderation', async () => {
  const controllerLogin = await request('/api/auth/claim-password', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@cityuniversity.edu',
      password: 'adminTestPass123'
    })
  });
  assert.equal(controllerLogin.status, 200);
  const adminToken = controllerLogin.data.token;

  const badReg = await request('/api/events/evt-102/register', {
    method: 'POST',
    body: JSON.stringify({
      userName: 'Test Student',
      studentId: 'CU-25-CSE-999',
      email: 'not-an-email'
    })
  });
  assert.equal(badReg.status, 400);

  const regRes = await request('/api/events/evt-102/register', {
    method: 'POST',
    body: JSON.stringify({
      userName: 'Tariqul Islam',
      studentId: 'CU-25-CSE-888',
      email: 'tariqul.test@cityuniversity.edu',
      department: 'Computer Science & Engineering'
    })
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.data.registration.status, 'pending');
  assert.match(regRes.data.registration.ticketCode, /^CUEC-/);
  const regId = regRes.data.registration.id;

  const duplicateReg = await request('/api/events/evt-102/register', {
    method: 'POST',
    body: JSON.stringify({
      userName: 'Tariqul Islam',
      studentId: 'CU-25-CSE-888',
      email: 'tariqul.test@cityuniversity.edu'
    })
  });
  assert.equal(duplicateReg.status, 400);

  const rejectRes = await request(`/api/events/evt-102/registrations/${regId}/reject`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(rejectRes.status, 200);
  const rejectedRecord = rejectRes.data.event.registrations.find((r) => r.id === regId);
  assert.equal(rejectedRecord.status, 'rejected');

  const approveRes = await request(`/api/events/evt-102/registrations/${regId}/approve`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(approveRes.status, 200);
  const approvedRecord = approveRes.data.event.registrations.find((r) => r.id === regId);
  assert.equal(approvedRecord.status, 'approved');

  const deleteReg = await request(`/api/events/evt-102/registrations/${regId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(deleteReg.status, 200);
});

test('Student Sign Up creates user account with hashed password and enforces password on Sign In', async () => {
  const signup = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Rafiul Islam',
      email: 'rafiul.new@cityuniversity.edu',
      studentId: 'CU-26-CSE-501',
      department: 'Computer Science & Engineering',
      batch: '64th Batch',
      password: 'secretPassword123'
    })
  });
  assert.equal(signup.status, 201);
  assert.equal(signup.data.user.role, 'user');
  assert.ok(signup.data.token);

  const wrongPass = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'rafiul.new@cityuniversity.edu',
      password: 'wrongPassword'
    })
  });
  assert.equal(wrongPass.status, 401);

  const rightPass = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'rafiul.new@cityuniversity.edu',
      password: 'secretPassword123'
    })
  });
  assert.equal(rightPass.status, 200);
  assert.equal(rightPass.data.user.studentId, 'CU-26-CSE-501');
  assert.ok(rightPass.data.token);
});

test('Controller Login requires credentials and Apply as a Controller grants controller role after Admin approval', async () => {
  const missingPass = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'controller.events@cityuniversity.edu',
      loginScope: 'controller'
    })
  });
  assert.equal(missingPass.status, 400);

  const studentScopeAttempt = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'student@cityuniversity.edu',
      password: 'anypassword',
      loginScope: 'controller'
    })
  });
  assert.equal(studentScopeAttempt.status, 403);

  const applyRes = await request('/api/auth/apply-controller', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Tahmid Hasan',
      email: 'tahmid.ctrl@cityuniversity.edu',
      studentId: 'CU-24-CSE-333',
      department: 'Computer Science & Engineering',
      assignedWing: 'programming',
      reason: 'Organized IUPC 2025',
      password: 'ctrlPassword99'
    })
  });
  assert.equal(applyRes.status, 201);
  assert.equal(applyRes.data.application.status, 'pending');
  const appId = applyRes.data.application.id;

  const beforeApprovalLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'tahmid.ctrl@cityuniversity.edu',
      password: 'ctrlPassword99',
      loginScope: 'controller'
    })
  });
  assert.equal(beforeApprovalLogin.status, 403);

  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@cityuniversity.edu',
      password: 'adminTestPass123',
      loginScope: 'controller'
    })
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  const listRes = await request('/api/auth/controller-applications', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(listRes.status, 200);
  assert.ok(listRes.data.applications.some((a) => a.id === appId));

  const approveRes = await request(`/api/auth/controller-applications/${appId}/review`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ decision: 'approved' })
  });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.data.application.status, 'approved');

  const afterApprovalLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'tahmid.ctrl@cityuniversity.edu',
      password: 'ctrlPassword99',
      loginScope: 'controller'
    })
  });
  assert.equal(afterApprovalLogin.status, 200);
  assert.equal(afterApprovalLogin.data.user.role, 'controller');
});

test('ahmed260725@gmail.com Event Controller account claims password once and signs in securely', async () => {
  const firstAttempt = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'ahmed260725@gmail.com',
      password: 'testClaimPassword',
      loginScope: 'controller'
    })
  });
  assert.equal(firstAttempt.status, 403);
  assert.equal(firstAttempt.data.requiresPasswordSetup, true);

  const claimRes = await request('/api/auth/claim-password', {
    method: 'POST',
    body: JSON.stringify({
      email: 'ahmed260725@gmail.com',
      password: 'testClaimPassword'
    })
  });
  assert.equal(claimRes.status, 200);
  assert.equal(claimRes.data.user.role, 'controller');
  assert.equal(claimRes.data.user.clubAffiliation, 'events_and_clubs');
  assert.ok(claimRes.data.token);

  const wrongLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'ahmed260725@gmail.com',
      password: 'wrongPassword',
      loginScope: 'controller'
    })
  });
  assert.equal(wrongLogin.status, 401);

  const validLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'ahmed260725@gmail.com',
      password: 'testClaimPassword',
      loginScope: 'controller'
    })
  });
  assert.equal(validLogin.status, 200);
  assert.equal(validLogin.data.user.email, 'ahmed260725@gmail.com');
  assert.equal(validLogin.data.user.role, 'controller');
});

test('Student sign-in required for club membership registration, controller approves/rejects requests and creates/deletes notices and gallery posts', async () => {
  // 1. Unauthenticated student cannot submit club join request
  const unauthJoin = await request('/api/clubs/applications', {
    method: 'POST',
    body: JSON.stringify({
      targetWing: 'programming',
      statementOfIntent: 'Want to join programming club'
    })
  });
  assert.equal(unauthJoin.status, 401);

  // 2. Guest receives empty applications array
  const guestApps = await request('/api/clubs/applications');
  assert.equal(guestApps.status, 200);
  assert.deepEqual(guestApps.data.applications, []);

  // 3. Sign up and sign in as student
  const studentSignup = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Nusrat Jahan',
      email: 'nusrat.club@cityuniversity.edu',
      studentId: 'CU-26-CSE-777',
      department: 'Computer Science & Engineering',
      batch: '64th Batch',
      password: 'studentPass123'
    })
  });
  assert.equal(studentSignup.status, 201);
  const studentToken = studentSignup.data.token;

  // 4. Signed-in student submits club membership request
  const joinRes = await request('/api/clubs/applications', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      targetWing: 'cyber_security',
      currentSemester: '4th Semester',
      statementOfIntent: 'Interested in CTF competitions and network defense'
    })
  });
  assert.equal(joinRes.status, 201);
  assert.equal(joinRes.data.application.status, 'pending');
  assert.equal(joinRes.data.application.targetClub, 'computer_club');
  const memId = joinRes.data.application.id;

  // Duplicate pending request blocked
  const dupJoin = await request('/api/clubs/applications', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      targetWing: 'cyber_security',
      statementOfIntent: 'Duplicate request'
    })
  });
  assert.equal(dupJoin.status, 409);

  // 5. Student is blocked (403) from controller-only actions
  const studentApprove = await request(`/api/clubs/applications/${memId}/approve`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  assert.equal(studentApprove.status, 403);

  const studentPostNotice = await request('/api/announcements', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ title: 'Unauthorized Notice', content: 'Blocked' })
  });
  assert.equal(studentPostNotice.status, 403);

  const studentPostGallery = await request('/api/gallery', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ title: 'Unauthorized Photo', imageUrl: '/images/cultural.jpg' })
  });
  assert.equal(studentPostGallery.status, 403);

  // 6. Controller signs in and approves membership, posts & deletes notice and gallery item
  const controllerLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'ahmed260725@gmail.com',
      password: 'testClaimPassword',
      loginScope: 'controller'
    })
  });
  assert.equal(controllerLogin.status, 200);
  const ctrlToken = controllerLogin.data.token;

  const approveMem = await request(`/api/clubs/applications/${memId}/approve`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${ctrlToken}` }
  });
  assert.equal(approveMem.status, 200);
  assert.equal(approveMem.data.application.status, 'approved');

  const createNotice = await request('/api/announcements', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ctrlToken}` },
    body: JSON.stringify({
      title: 'CTF Practice Session Notice',
      content: 'Weekly CTF practice starts Friday at 3 PM in Cyber Lab.',
      priority: 'competition',
      clubId: 'computer_club',
      pinned: true
    })
  });
  assert.equal(createNotice.status, 201);
  const noticeId = createNotice.data.announcement.id;

  const updateNotice = await request(`/api/announcements/${noticeId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${ctrlToken}` },
    body: JSON.stringify({ pinned: false })
  });
  assert.equal(updateNotice.status, 200);
  assert.equal(updateNotice.data.announcement.pinned, false);

  const deleteNotice = await request(`/api/announcements/${noticeId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${ctrlToken}` }
  });
  assert.equal(deleteNotice.status, 200);

  const createPhoto = await request('/api/gallery', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ctrlToken}` },
    body: JSON.stringify({
      title: 'Cyber Lab Workshop',
      imageUrl: '/images/cyber_security.jpg',
      wingSlug: 'cyber_security',
      clubId: 'computer_club'
    })
  });
  assert.equal(createPhoto.status, 201);
  const photoId = createPhoto.data.item.id;

  const deletePhoto = await request(`/api/gallery/${photoId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${ctrlToken}` }
  });
  assert.equal(deletePhoto.status, 200);

  const deleteMem = await request(`/api/clubs/applications/${memId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${ctrlToken}` }
  });
  assert.equal(deleteMem.status, 200);
});

test('Signed-in student receives only their own approved and pending club registrations for Student Dashboard', async () => {
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'student@cityuniversity.edu' })
  });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.data.user.role, 'user');
  const studentToken = loginRes.data.token;

  const appsRes = await request('/api/clubs/applications', {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  assert.equal(appsRes.status, 200);
  const apps = appsRes.data.applications;

  assert.ok(apps.some((a) => a.targetWing === 'programming' && a.status === 'approved'));
  assert.ok(apps.some((a) => a.targetWing === 'cultural' && a.status === 'pending'));
  assert.ok(apps.every((a) => a.applicantEmail === 'student@cityuniversity.edu'));
});
