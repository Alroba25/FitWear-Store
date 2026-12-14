const express = require('express');
const authController = require('./auth.controller');
const { registerSchema, loginSchema, validate } = require('./auth.validation');
const authenticate = require('../../middlewares/auth.middleware');

const router = express.Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;
