import crypto from 'crypto';
import { dataService } from '../services/dataService.js';
import { signAuthToken } from '../utils/token.js';
import {
  sanitizeString,
  sanitizePlainObject,
  isValidEmail,
  getClubForWing,
  hashPassword,
  verifyPassword
} from '../utils/validators.js';

function getConfiguredControllerPasscode() {
  return typeof process.env.CONTROLLER_ACCESS_PASSCODE === 'string'
    ? process.env.CONTROLLER_ACCESS_PASSCODE
    : '';
}

function timingSafeMatch(input, expected) {
  const a = Buffer.from(String(input), 'utf8');
  const b = Buffer.from(String(expected), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function toPublicUser(user) {
  if (!user) return null;
  const copy = { ...user };
  delete copy._id;
  delete copy.__v;
  delete copy.passwordHash;
  return copy;
}

export async function login(req, res) {
  const email = sanitizeString(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const loginScope = sanitizeString(req.body?.loginScope, 30);

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address is required.' });
  }

  if (loginScope === 'controller' && !password) {
    return res.status(400).json({
      success: false,
      message: 'Controller email and password are required.'
    });
  }

  const user = await dataService.findUserByEmail(email);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Account not found. Please check your email or sign up first.'
    });
  }

  if (
    loginScope === 'controller' &&
    user.role !== 'controller' &&
    user.role !== 'administrator'
  ) {
    return res.status(403).json({
      success: false,
      message:
        'This account does not have Controller privileges yet. Apply as a Controller or wait for Administrator approval.'
    });
  }

  const isPrivileged = user.role === 'controller' || user.role === 'administrator';
  if (isPrivileged) {
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Controller email and password are required.'
      });
    }

    const configuredPasscode = getConfiguredControllerPasscode();
    if (configuredPasscode) {
      if (!timingSafeMatch(password, configuredPasscode)) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }
    } else if (user.passwordHash) {
      if (!verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        requiresPasswordSetup: true,
        message:
          'First-time setup required: confirm your password below to activate and lock this account.'
      });
    }
  } else if (user.passwordHash) {
    if (!password || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }
  }

  const publicUser = toPublicUser(user);
  const token = signAuthToken(publicUser);
  res.json({ success: true, user: publicUser, token });
}

export async function claimControllerPassword(req, res) {
  if (getConfiguredControllerPasscode()) {
    return res.status(403).json({
      success: false,
      message: 'Controller access passcode is managed via server environment configuration.'
    });
  }

  const email = sanitizeString(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid controller email address.'
    });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.'
    });
  }

  const user = await dataService.findUserByEmail(email);
  if (!user || (user.role !== 'controller' && user.role !== 'administrator')) {
    return res.status(404).json({
      success: false,
      message: 'Registered controller account not found for this email.'
    });
  }

  if (user.passwordHash) {
    return res.status(409).json({
      success: false,
      message: 'A password is already set for this account. Please sign in normally.'
    });
  }

  const updated = await dataService.updateUser(user.id, {
    passwordHash: hashPassword(password)
  });

  const publicUser = toPublicUser(updated || user);
  const token = signAuthToken(publicUser);
  res.json({ success: true, user: publicUser, token });
}

export async function register(req, res) {
  const name = sanitizeString(req.body?.name, 100);
  const email = sanitizeString(req.body?.email, 120).toLowerCase();
  const studentId = sanitizeString(req.body?.studentId, 50);
  const department = sanitizeString(req.body?.department, 100) || 'Computer Science & Engineering';
  const batch = sanitizeString(req.body?.batch, 40) || '60th Batch';
  const semester = sanitizeString(req.body?.semester, 40) || '1st Semester';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || !email || !studentId) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and Student ID are required.'
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.'
    });
  }

  if (password && password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.'
    });
  }

  const existing = await dataService.findUserByEmailOrStudentId(email, studentId);
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'A student account with this email or Student ID already exists.'
    });
  }

  const newUser = {
    id: `usr-std-${Date.now()}`,
    name,
    email,
    passwordHash: password ? hashPassword(password) : undefined,
    role: 'user',
    studentId,
    department,
    batch,
    semester,
    avatar: '/city-university-logo.jpg',
    joinedAt: new Date().toISOString().split('T')[0]
  };

  const created = await dataService.createUser(newUser);
  const token = signAuthToken(created);
  res.status(201).json({ success: true, user: created, token });
}

export async function applyAsController(req, res) {
  const body = sanitizePlainObject(req.body || {});
  const name = sanitizeString(body.name, 100);
  const email = sanitizeString(body.email, 120).toLowerCase();
  const studentId = sanitizeString(body.studentId, 50);
  const department = sanitizeString(body.department, 100) || 'Computer Science & Engineering';
  const assignedWing = sanitizeString(body.assignedWing, 40) || 'programming';
  const reason = sanitizeString(body.reason, 500);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || !email || !studentId) {
    return res.status(400).json({
      success: false,
      message: 'Full name, Student/Faculty ID, and email are required.'
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.'
    });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Please set a password (at least 6 characters) for your controller login.'
    });
  }

  const validWings = ['programming', 'cyber_security', 'research', 'sports', 'cultural', 'tour'];
  const normalizedWing = validWings.includes(assignedWing) ? assignedWing : 'programming';
  const clubAffiliation = getClubForWing(normalizedWing);

  const existingUser = await dataService.findUserByEmail(email);
  if (existingUser && (existingUser.role === 'controller' || existingUser.role === 'administrator')) {
    return res.status(400).json({
      success: false,
      message: 'This email already has Controller or Administrator access.'
    });
  }

  const pendingApp = await dataService.findPendingControllerApplicationByEmail(email);
  if (pendingApp) {
    return res.status(400).json({
      success: false,
      message: 'A controller application for this email is already pending approval.'
    });
  }

  if (!existingUser) {
    await dataService.createUser({
      id: `usr-ctrl-app-${Date.now()}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'user',
      studentId,
      department,
      batch: 'Applicant',
      semester: 'Controller Candidate',
      clubAffiliation,
      assignedWing: normalizedWing,
      avatar: '/city-university-logo.jpg',
      joinedAt: new Date().toISOString().split('T')[0]
    });
  } else if (!existingUser.passwordHash) {
    await dataService.updateUser(existingUser.id, {
      passwordHash: hashPassword(password)
    });
  }

  const application = await dataService.createControllerApplication({
    id: `ctrl-app-${Date.now()}`,
    name,
    email,
    studentId,
    department,
    assignedWing: normalizedWing,
    clubAffiliation,
    reason,
    status: 'pending',
    appliedAt: new Date().toISOString()
  });

  res.status(201).json({
    success: true,
    message:
      'Controller application submitted! Sent to the Controller Dashboard for approval.',
    application
  });
}

export async function getControllerApplications(_req, res) {
  const applications = await dataService.getControllerApplications();
  res.json({ success: true, applications });
}

export async function reviewControllerApplication(req, res) {
  const application = await dataService.findControllerApplicationById(req.params.id);
  if (!application) {
    return res.status(404).json({ success: false, message: 'Controller application not found.' });
  }

  const decision = req.body?.decision === 'approved' ? 'approved' : 'rejected';
  const updatedApp = await dataService.updateControllerApplication(application.id, {
    status: decision,
    reviewedBy: req.authUser?.name || 'Administrator',
    reviewedAt: new Date().toISOString()
  });

  if (decision === 'approved') {
    const applicantUser = await dataService.findUserByEmail(application.email);
    if (applicantUser) {
      await dataService.updateUser(applicantUser.id, {
        role: 'controller',
        assignedWing: application.assignedWing,
        clubAffiliation: application.clubAffiliation
      });
    }
  }

  res.json({
    success: true,
    message:
      decision === 'approved'
        ? `${application.name} has been approved as an Event Controller.`
        : `Controller application from ${application.name} has been rejected.`,
    application: updatedApp
  });
}

export async function me(req, res) {
  if (!req.authUser) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }
  res.json({ success: true, user: req.authUser });
}
