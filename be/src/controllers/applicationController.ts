import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Application from '../models/Application';
import Job from '../models/Job';
import { UserRole } from '../models/User';

export const applyToJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { jobId, coverLetter } = req.body;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: userId,
    });

    if (existingApplication) {
      res.status(400).json({ message: 'You have already applied to this job' });
      return;
    }

    // Create application
    const application = new Application({
      job: jobId,
      applicant: userId,
      coverLetter,
      status: 'pending',
    });

    await application.save();

    // Increment applications count
    job.applicationsCount += 1;
    await job.save();

    res.status(201).json({
      message: 'Application submitted successfully',
      application,
    });
  } catch (error: any) {
    console.error('Apply to job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMyApplications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const applications = await Application.find({ applicant: userId })
      .populate({
        path: 'job',
        populate: { path: 'company' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ applications });
  } catch (error: any) {
    console.error('Get my applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getJobApplications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { jobId } = req.params;

    // Check if job exists and user posted it
    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }

    if (
      job.postedBy.toString() !== userId &&
      req.user?.role !== UserRole.SUPERADMIN
    ) {
      res
        .status(403)
        .json({
          message: 'You can only view applications for jobs you posted',
        });
      return;
    }

    const applications = await Application.find({ job: jobId })
      .populate('applicant', '-password')
      .sort({ createdAt: -1 });

    res.status(200).json({ applications });
  } catch (error: any) {
    console.error('Get job applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateApplicationStatus = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { status } = req.body;

    const application = await Application.findById(id).populate('job');
    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    const job = application.job as any;

    // Check if user posted the job
    if (
      job.postedBy.toString() !== userId &&
      req.user?.role !== UserRole.SUPERADMIN
    ) {
      res
        .status(403)
        .json({
          message: 'You can only update applications for jobs you posted',
        });
      return;
    }

    // Validate status
    const validStatuses = [
      'pending',
      'reviewing',
      'shortlisted',
      'rejected',
      'accepted',
    ];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ message: 'Invalid status' });
      return;
    }

    application.status = status;
    await application.save();

    res.status(200).json({
      message: 'Application status updated successfully',
      application,
    });
  } catch (error: any) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getApplication = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    const application = await Application.findById(id)
      .populate('applicant', '-password')
      .populate({
        path: 'job',
        populate: { path: 'company' },
      });

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    const job = application.job as any;

    // Check permissions
    const isApplicant = application.applicant._id.toString() === userId;
    const isJobPoster = job.postedBy.toString() === userId;
    const isSuperAdmin = req.user?.role === UserRole.SUPERADMIN;

    if (!isApplicant && !isJobPoster && !isSuperAdmin) {
      res
        .status(403)
        .json({
          message: 'You do not have permission to view this application',
        });
      return;
    }

    res.status(200).json({ application });
  } catch (error: any) {
    console.error('Get application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
