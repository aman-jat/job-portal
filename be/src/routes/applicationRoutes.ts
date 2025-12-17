import express from 'express';
import {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  getApplication,
} from '../controllers/applicationController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

router.post('/', authenticate, authorize(UserRole.JOBSEEKER), applyToJob);
router.get(
  '/my-applications',
  authenticate,
  authorize(UserRole.JOBSEEKER),
  getMyApplications
);
router.get(
  '/job/:jobId',
  authenticate,
  authorize(UserRole.HR, UserRole.ADMIN, UserRole.SUPERADMIN),
  getJobApplications
);
router.get('/:id', authenticate, getApplication);
router.put(
  '/:id/status',
  authenticate,
  authorize(UserRole.HR, UserRole.ADMIN, UserRole.SUPERADMIN),
  updateApplicationStatus
);

export default router;
