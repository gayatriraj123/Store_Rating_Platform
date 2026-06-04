const express = require('express');
const {
  getStores,
  submitRating,
  updateRating,
  getProfile,
} = require('../controllers/userController');
const authenticate = require('../middleware/authMiddleware');
const { isUser } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  ratingValidation,
  updateRatingValidation,
} = require('../validations/authValidation');

const router = express.Router();

router.use(authenticate, isUser);

router.get('/stores', getStores);
router.post('/ratings', ratingValidation, validateRequest, submitRating);
router.put('/ratings/:id', updateRatingValidation, validateRequest, updateRating);
router.get('/profile', getProfile);

module.exports = router;
