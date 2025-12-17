import express from 'express';
import {
  createJob,
  getJobs,
  getJob,
  updateJob,
  deleteJob,
  getMyJobs,
} from '../controllers/jobController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorize(UserRole.HR, UserRole.ADMIN),
  createJob
);
router.get('/', authenticate, getJobs);
router.get(
  '/my-jobs',
  authenticate,
  authorize(UserRole.HR, UserRole.ADMIN),
  getMyJobs
);
router.get('/:id', authenticate, getJob);
router.put(
  '/:id',
  authenticate,
  authorize(UserRole.HR, UserRole.ADMIN),
  updateJob
);
router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.HR, UserRole.ADMIN),
  deleteJob
);

export default router;
