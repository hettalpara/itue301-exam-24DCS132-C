const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { listHubs, updateHub } = require('../controllers/hubController');

const router = express.Router();

router.get('/', listHubs);
router.patch('/:id', authGuard, authorize('agent'), updateHub);

module.exports = router;
