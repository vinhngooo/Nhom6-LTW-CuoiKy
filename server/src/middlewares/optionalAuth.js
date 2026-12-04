import { authenticate } from './auth.js';

const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) return next();

  authenticate(req, res, () => {
    next();
  });
};

export default optionalAuth;