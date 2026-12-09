import express from 'express';
import {
  createComplaint, getCitizenComplaints, updateCitizenComplaint,
  getOfficerComplaints, updateOfficerStatus, deleteComplaint, submitFeedback,
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();
router.use(protect);

router.route('/citizen')
  .post(authorize('citizen'), upload.array('images', 5), createComplaint)
  .get(authorize('citizen'), getCitizenComplaints);

router.route('/citizen/:id')
  .put(authorize('citizen'), upload.array('images', 5), updateCitizenComplaint)
  .delete(authorize('citizen'), deleteComplaint);
router.post('/citizen/:id/feedback', authorize('citizen'), submitFeedback);

router.get('/officer', authorize('officer'), getOfficerComplaints);
router.put('/officer/:id', authorize('officer'), upload.array('proofOfWork', 5), updateOfficerStatus);
export default router;
