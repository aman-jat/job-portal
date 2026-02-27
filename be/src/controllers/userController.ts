import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import fs from 'fs';
import path from 'path';

export const getProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const user = await User.findById(userId)
      .select('-password')
      .populate('company');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json({ user });
  } catch (error: any) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const updates = req.body;

    // Remove fields that shouldn't be updated directly
    delete updates.password;
    delete updates.email;
    delete updates.role;
    delete updates._id;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user,
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const uploadProfilePicture = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    console.log('uploadProfilePicture endpoint hit');
    console.log('User ID:', req.user?.userId);
    console.log('File received:', req.file);

    const userId = req.user?.userId;

    if (!req.file) {
      console.log('No file uploaded');
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      console.log('User not found:', userId);
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Delete old profile picture if exists
    if (user.profilePicture) {
      const oldPath = path.join(process.cwd(), user.profilePicture);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
        console.log('Deleted old profile picture:', oldPath);
      }
    }

    // Update user with new profile picture path
    user.profilePicture = req.file.path;
    await user.save();

    console.log('Profile picture updated successfully:', user.profilePicture);

    res.status(200).json({
      message: 'Profile picture uploaded successfully',
      profilePicture: user.profilePicture,
    });
  } catch (error: any) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const uploadResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Delete old resume if exists
    if (user.resume) {
      const oldPath = path.join(process.cwd(), user.resume);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Update user with new resume path
    user.resume = req.file.path;
    await user.save();

    res.status(200).json({
      message: 'Resume uploaded successfully',
      resume: user.resume,
    });
  } catch (error: any) {
    console.error('Upload resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
