import { dataService } from '../services/dataService.js';
import { sanitizePlainObject, sanitizeString } from '../utils/validators.js';

export async function getUsers(_req, res) {
  const users = await dataService.getUsers();
  res.json({ success: true, users });
}

export async function getUserById(req, res) {
  const user = await dataService.findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  res.json({ success: true, user });
}

export async function updateUser(req, res) {
  const targetId = req.params.id;
  const isSelf = req.authUser?.id === targetId;
  const isAdmin = req.authUser?.role === 'administrator';

  if (!isSelf && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. You can only update your own profile.'
    });
  }

  const body = sanitizePlainObject(req.body || {});
  const patch = {};
  if (body.name) patch.name = sanitizeString(body.name, 100);
  if (body.department) patch.department = sanitizeString(body.department, 100);
  if (body.semester) patch.semester = sanitizeString(body.semester, 40);
  if (body.phone) patch.phone = sanitizeString(body.phone, 40);

  const updated = await dataService.updateUser(targetId, patch);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  res.json({ success: true, user: updated });
}
