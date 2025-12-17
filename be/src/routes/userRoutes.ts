import express from 'express';
import {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  uploadResume,
} from '../controllers/userController';
import { authenticate } from '../middleware/auth';
import {
  uploadProfilePicture as uploadPicture,
  uploadResume as uploadResumeFile,
} from '../config/multer';

const router = express.Router();

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.post(
  '/profile-picture',
  authenticate,
  uploadPicture.single('profilePicture'),
  uploadProfilePicture
);
router.post(
  '/resume',
  authenticate,
  uploadResumeFile.single('resume'),
  uploadResume
);

export default router;
