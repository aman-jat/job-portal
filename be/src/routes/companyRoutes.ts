import express from 'express';
import {
  createCompany,
  getCompany,
  updateCompany,
  addHRMember,
  removeHRMember,
  getMyCompany,
} from '../controllers/companyController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

router.post('/', authenticate, authorize(UserRole.ADMIN), createCompany);
router.get(
  '/my-company',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.HR),
  getMyCompany
);
router.get('/:id', authenticate, getCompany);
router.put('/:id', authenticate, authorize(UserRole.ADMIN), updateCompany);
router.post('/:id/hr', authenticate, authorize(UserRole.ADMIN), addHRMember);
router.delete(
  '/:id/hr/:hrId',
  authenticate,
  authorize(UserRole.ADMIN),
  removeHRMember
);

export default router;
