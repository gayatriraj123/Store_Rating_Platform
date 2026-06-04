const { errorResponse } = require('../utils/response');

const authorizeRole = (role) => (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, 401, 'Authentication is required');
  }

  if (req.user.role !== role) {
    return errorResponse(res, 403, 'You do not have permission to access this resource');
  }

  return next();
};

const isAdmin = authorizeRole('ADMIN');
const isUser = authorizeRole('USER');
const isStoreOwner = authorizeRole('STORE_OWNER');

module.exports = {
  isAdmin,
  isUser,
  isStoreOwner,
};
