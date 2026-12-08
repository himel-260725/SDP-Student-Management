import { dataService } from '../services/dataService.js';
import { verifyAuthToken } from '../utils/token.js';

export async function attachAuthUser(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const verified = verifyAuthToken(token);
      if (verified && verified.sub) {
        const user = await dataService.findUserById(verified.sub);
        if (user) {
          req.authUser = user;
        }
      }
    }
  } catch {
    // Do not crash request on malformed token
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.authUser) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in.'
    });
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.authUser) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.'
      });
    }
    if (!roles.includes(req.authUser.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You do not have permission for this action.'
      });
    }
    next();
  };
}
