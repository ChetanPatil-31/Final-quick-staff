import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { createBooking, listBookings, updateStatus, rescheduleBooking, createBookingReview, getBookingStats, getBookingsByClientId } from '../controllers/bookings.controller.js';

const router = Router();

router.get('/', authRequired(), listBookings);
router.get('/client', authRequired(), listBookings);
router.post('/', authRequired(['client']), createBooking);
router.patch('/:bookingId/status', authRequired(), updateStatus);
router.patch('/:bookingId/reschedule', authRequired(['client']), rescheduleBooking);
router.post('/:bookingId/review', authRequired(['client']), createBookingReview);
router.get('/stats', authRequired(), getBookingStats);
router.get('/client/:clientId/history', authRequired(['worker']), getBookingsByClientId);

export default router;

