const express = require('express');
const router = express.Router();
const { register, verifyOtp, login, resendOtp, deleteUnverifiedUser } = require('../controllers/auth.controller');

router.post('/register', register);
router.post('/verify-otp', verifyOtp);
router.post('/login', login);
router.post('/resend-otp', resendOtp);
router.post('/delete-unverified', deleteUnverifiedUser);

module.exports = router;
