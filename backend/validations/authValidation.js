const { body, param } = require('express-validator');

const passwordRule = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be between 8 and 16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/`~+=]/)
  .withMessage('Password must contain at least one special character');

const newPasswordRule = body('newPassword')
  .isLength({ min: 8, max: 16 })
  .withMessage('New password must be between 8 and 16 characters')
  .matches(/[A-Z]/)
  .withMessage('New password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/`~+=]/)
  .withMessage('New password must contain at least one special character');

const nameRule = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters');

const emailRule = body('email')
  .trim()
  .isEmail()
  .withMessage('A valid email is required')
  .normalizeEmail();

const addressRule = body('address')
  .optional({ nullable: true, checkFalsy: true })
  .trim()
  .isLength({ max: 400 })
  .withMessage('Address cannot exceed 400 characters');

const registerValidation = [
  nameRule,
  emailRule,
  passwordRule,
  body('role')
    .isIn(['ADMIN', 'USER', 'STORE_OWNER'])
    .withMessage('Role must be ADMIN, USER, or STORE_OWNER'),
];

const loginValidation = [
  emailRule,
  body('password').notEmpty().withMessage('Password is required'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  newPasswordRule,
  body('confirmNewPassword')
    .notEmpty()
    .withMessage('Confirm password is required')
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('New password and confirm password must match'),
];

const forgotPasswordValidation = [
  emailRule,
];

const resetPasswordValidation = [
  body('token').trim().notEmpty().withMessage('Reset token is required'),
  newPasswordRule,
  body('confirmNewPassword')
    .optional()
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('New password and confirm password must match'),
];

const adminCreateUserValidation = [
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  body('role')
    .isIn(['ADMIN', 'USER', 'STORE_OWNER'])
    .withMessage('Role must be ADMIN, USER, or STORE_OWNER'),
];

const storeValidation = [
  body('name').trim().notEmpty().withMessage('Store name is required'),
  emailRule,
  addressRule,
  body('owner_id').isInt({ min: 1 }).withMessage('A valid owner_id is required'),
];

const ratingValidation = [
  body('storeId').isInt({ min: 1 }).withMessage('A valid storeId is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

const updateRatingValidation = [
  param('id').isInt({ min: 1 }).withMessage('A valid rating id is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

module.exports = {
  registerValidation,
  loginValidation,
  changePasswordValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  adminCreateUserValidation,
  storeValidation,
  ratingValidation,
  updateRatingValidation,
};
