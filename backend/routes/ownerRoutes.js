const express = require('express');
const {
  dashboard,
  getRatings,
} = require('../controllers/ownerController');
const authenticate = require('../middleware/authMiddleware');
const { isStoreOwner } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate, isStoreOwner);

router.get('/dashboard', dashboard);
router.get('/ratings', getRatings);

module.exports = router;
