const express = require('express');
const {
  dashboard,
  addUser,
  addStore,
  getUsers,
  getUserDetails,
  getStores,
} = require('../controllers/adminController');
const authenticate = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  adminCreateUserValidation,
  storeValidation,
} = require('../validations/authValidation');

const router = express.Router();

router.use(authenticate, isAdmin);

router.get('/dashboard', dashboard);
router.post('/users', adminCreateUserValidation, validateRequest, addUser);
router.get('/users', getUsers);
router.get('/users/:id', getUserDetails);
router.post('/stores', storeValidation, validateRequest, addStore);
router.get('/stores', getStores);

module.exports = router;
