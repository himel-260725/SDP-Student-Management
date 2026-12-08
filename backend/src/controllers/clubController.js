import { dataService } from '../services/dataService.js';
import {
  sanitizePlainObject,
  sanitizeString,
  isValidEmail,
  getClubForWing
} from '../utils/validators.js';

const VALID_WINGS = ['programming', 'cyber_security', 'research', 'sports', 'cultural', 'tour'];

export async function getClubs(_req, res) {
  const clubs = await dataService.getClubs();
  res.json({ success: true, clubs });
}

export async function getClubById(req, res) {
  const club = await dataService.getClubById(req.params.id);
  if (!club) {
    return res.status(404).json({ success: false, message: 'Club not found.' });
  }
  res.json({ success: true, club });
}

export async function getClubApplications(req, res) {
  if (!req.authUser) {
    return res.json({ success: true, applications: [] });
  }

  const all = await dataService.getClubMemberships({
    targetClub: sanitizeString(req.query?.targetClub, 40) || 'all',
    targetWing: sanitizeString(req.query?.targetWing, 40) || 'all',
    status: sanitizeString(req.query?.status, 30) || 'all'
  });

  const isManager =
    req.authUser.role === 'administrator' || req.authUser.role === 'controller';

  if (isManager) {
    return res.json({ success: true, applications: all });
  }

  const userEmail = String(req.authUser.email || '').toLowerCase();
  const mine = all.filter(
    (app) =>
      app.userId === req.authUser.id ||
      String(app.applicantEmail || '').toLowerCase() === userEmail ||
      (req.authUser.studentId && app.studentId === req.authUser.studentId)
  );

  return res.json({ success: true, applications: mine });
}

export async function submitClubApplication(req, res) {
  if (req.authUser?.role !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'Only signed-in student accounts can register for club membership.'
    });
  }

  const body = sanitizePlainObject(req.body || {});
  const targetWing = sanitizeString(body.targetWing, 40);

  if (!VALID_WINGS.includes(targetWing)) {
    return res.status(400).json({
      success: false,
      message: 'Please select a valid club wing to join.'
    });
  }

  const applicantName = sanitizeString(body.applicantName || req.authUser.name, 100);
  const applicantEmail = sanitizeString(
    body.applicantEmail || req.authUser.email,
    120
  ).toLowerCase();
  const studentId = sanitizeString(body.studentId || req.authUser.studentId, 50);
  const department =
    sanitizeString(body.department || req.authUser.department, 100) ||
    'Computer Science & Engineering';
  const currentSemester =
    sanitizeString(body.currentSemester || req.authUser.semester, 40) || '3rd Semester';
  const statementOfIntent = sanitizeString(body.statementOfIntent, 600);
  const experience = sanitizeString(body.experience, 400);

  if (!applicantName || !studentId || !isValidEmail(applicantEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Student name, Student ID, and a valid email address are required.'
    });
  }

  const existing = await dataService.findExistingClubMembership(
    applicantEmail,
    studentId,
    targetWing
  );

  if (existing) {
    return res.status(409).json({
      success: false,
      message:
        existing.status === 'approved'
          ? 'You are already an approved member of this club wing.'
          : 'You already have a pending membership request for this club wing.'
    });
  }

  const targetClub = getClubForWing(targetWing);
  const created = await dataService.createClubMembership({
    id: `mem-${Date.now()}`,
    userId: req.authUser.id,
    applicantName,
    applicantEmail,
    studentId,
    department,
    currentSemester,
    targetClub,
    targetWing,
    statementOfIntent,
    experience,
    status: 'pending',
    adminNotes: '',
    submittedAt: new Date().toISOString()
  });

  res.status(201).json({
    success: true,
    application: created,
    message: 'Club membership request submitted! An Event Controller will review and approve it.'
  });
}

export async function approveClubApplication(req, res) {
  const existing = await dataService.findClubMembershipById(req.params.id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Club membership request not found.'
    });
  }

  const body = sanitizePlainObject(req.body || {});
  const adminNotes =
    sanitizeString(body.adminNotes, 300) ||
    'Joining request reviewed and approved for official club membership.';

  const wasAlreadyApproved = existing.status === 'approved';
  const updated = await dataService.updateClubMembership(existing.id, {
    status: 'approved',
    adminNotes,
    reviewedBy: req.authUser?.name || 'Event Controller',
    reviewedAt: new Date().toISOString()
  });

  if (!wasAlreadyApproved) {
    await dataService.incrementClubMembers(existing.targetClub, 1);
  }

  const user =
    (existing.userId ? await dataService.findUserById(existing.userId) : null) ||
    (await dataService.findUserByEmail(existing.applicantEmail));
  if (user) {
    await dataService.updateUser(user.id, {
      clubAffiliation: existing.targetClub,
      assignedWing: existing.targetWing
    });
  }

  const club = await dataService.getClubById(existing.targetClub);

  res.json({
    success: true,
    application: updated,
    club,
    message: `${existing.applicantName} approved as an official club member.`
  });
}

export async function rejectClubApplication(req, res) {
  const existing = await dataService.findClubMembershipById(req.params.id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Club membership request not found.'
    });
  }

  const body = sanitizePlainObject(req.body || {});
  const adminNotes =
    sanitizeString(body.adminNotes, 300) ||
    'Request could not be approved at this time.';

  const updated = await dataService.updateClubMembership(existing.id, {
    status: 'rejected',
    adminNotes,
    reviewedBy: req.authUser?.name || 'Event Controller',
    reviewedAt: new Date().toISOString()
  });

  res.json({
    success: true,
    application: updated,
    message: `Membership request for ${existing.applicantName} marked as rejected.`
  });
}

export async function deleteClubApplication(req, res) {
  const removed = await dataService.deleteClubMembership(req.params.id);
  if (!removed) {
    return res.status(404).json({
      success: false,
      message: 'Club membership request not found.'
    });
  }
  res.json({ success: true, message: 'Club membership record removed.' });
}
