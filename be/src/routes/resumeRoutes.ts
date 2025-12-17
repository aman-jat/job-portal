import express from 'express';
import { parseResume, applyParsedData } from '../controllers/resumeController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

router.post('/parse', authenticate, authorize(UserRole.JOBSEEKER), parseResume);
router.post(
  '/apply-parsed-data',
  authenticate,
  authorize(UserRole.JOBSEEKER),
  applyParsedData
);

export default router;
