const express = require('express');
const { register, login, updateProfile } = require('../controller/UserController');
const auth = require('../middlewares/auth');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.put('/profile', auth, updateProfile);

module.exports = router;