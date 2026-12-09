import express from 'express';
import { getAllComplaints, assignOfficer, getAnalytics, getOfficersList } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/complaints', getAllComplaints);
router.put('/assign/:id', assignOfficer);
router.get('/analytics', getAnalytics);
router.get('/officers', getOfficersList);

export default router;
