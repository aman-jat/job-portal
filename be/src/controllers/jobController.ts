import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Job from '../models/Job';
import User from '../models/User';

export const createJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const {
      title,
      description,
      skills,
      salaryRange,
      location,
      jobType,
      experienceLevel,
    } = req.body;

    // Get user's company
    const user = await User.findById(userId);
    if (!user || !user.company) {
      res.status(400).json({
        message: 'You must be associated with a company to post jobs',
      });
      return;
    }

    const job = new Job({
      title,
      description,
      skills,
      salaryRange,
      location,
      jobType,
      experienceLevel,
      company: user.company,
      postedBy: userId,
      status: 'active',
    });

    await job.save();

    res.status(201).json({
      message: 'Job posted successfully',
      job,
    });
  } catch (error: any) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getJobs = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      search,
      skills,
      minSalary,
      maxSalary,
      jobType,
      experienceLevel,
      page = 1,
      limit = 10,
    } = req.query;

    const query: any = { status: 'active' };

    // Text search
    if (search) {
      query.$text = { $search: search as string };
    }

    // Skills filter
    if (skills) {
      const skillsArray = (skills as string).split(',');
      query.skills = { $in: skillsArray };
    }

    // Salary filter
    if (minSalary || maxSalary) {
      query['salaryRange.min'] = {};
      if (minSalary)
        query['salaryRange.min'].$gte = parseInt(minSalary as string);
      if (maxSalary)
        query['salaryRange.max'].$lte = parseInt(maxSalary as string);
    }

    // Job type filter
    if (jobType) {
      query.jobType = jobType;
    }

    // Experience level filter
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const jobs = await Job.find(query)
      .populate('company')
      .populate('postedBy', '-password')
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    const total = await Job.countDocuments(query);

    res.status(200).json({
      jobs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id)
      .populate('company')
      .populate('postedBy', '-password');

    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }

    res.status(200).json({ job });
  } catch (error: any) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const updates = req.body;

    const job = await Job.findById(id);
    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }

    // Check if user posted this job
    if (job.postedBy.toString() !== userId) {
      res.status(403).json({ message: 'You can only update jobs you posted' });
      return;
    }

    // Remove fields that shouldn't be updated
    delete updates.company;
    delete updates.postedBy;
    delete updates.applicationsCount;
    delete updates._id;

    const updatedJob = await Job.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Job updated successfully',
      job: updatedJob,
    });
  } catch (error: any) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    const job = await Job.findById(id);
    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }

    // Check if user posted this job
    if (job.postedBy.toString() !== userId) {
      res.status(403).json({ message: 'You can only delete jobs you posted' });
      return;
    }

    await Job.findByIdAndDelete(id);

    res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error: any) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMyJobs = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const jobs = await Job.find({ postedBy: userId })
      .populate('company')
      .sort({ createdAt: -1 });

    res.status(200).json({ jobs });
  } catch (error: any) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
