import { Router } from 'express';
import { register, login, me, requestOtp, resetPassword, changePassword } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/auth.schema.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authRequired(), me);

router.post('/request-otp', requestOtp);
router.post('/reset-password', resetPassword);
router.post('/change-password', authRequired(), changePassword);

export default router;

