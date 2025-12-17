import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Company from '../models/Company';
import User, { UserRole } from '../models/User';

export const createCompany = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { name, description, website, industry, size, location } = req.body;

    // Check if admin already has a company
    const existingCompany = await Company.findOne({ admin: userId });
    if (existingCompany) {
      res
        .status(400)
        .json({ message: 'You already have a company registered' });
      return;
    }

    const company = new Company({
      name,
      description,
      website,
      industry,
      size,
      location,
      admin: userId,
      hrMembers: [],
    });

    await company.save();

    // Update user's company reference
    await User.findByIdAndUpdate(userId, { company: company._id });

    res.status(201).json({
      message: 'Company created successfully',
      company,
    });
  } catch (error: any) {
    console.error('Create company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCompany = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const company = await Company.findById(id)
      .populate('admin', '-password')
      .populate('hrMembers', '-password');

    if (!company) {
      res.status(404).json({ message: 'Company not found' });
      return;
    }

    res.status(200).json({ company });
  } catch (error: any) {
    console.error('Get company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateCompany = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const updates = req.body;

    const company = await Company.findById(id);
    if (!company) {
      res.status(404).json({ message: 'Company not found' });
      return;
    }

    // Check if user is the admin
    if (company.admin.toString() !== userId) {
      res
        .status(403)
        .json({ message: 'Only company admin can update company details' });
      return;
    }

    // Remove fields that shouldn't be updated directly
    delete updates.admin;
    delete updates.hrMembers;
    delete updates._id;

    const updatedCompany = await Company.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Company updated successfully',
      company: updatedCompany,
    });
  } catch (error: any) {
    console.error('Update company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const addHRMember = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { hrEmail } = req.body;

    const company = await Company.findById(id);
    if (!company) {
      res.status(404).json({ message: 'Company not found' });
      return;
    }

    // Check if user is the admin
    if (company.admin.toString() !== userId) {
      res
        .status(403)
        .json({ message: 'Only company admin can add HR members' });
      return;
    }

    // Find HR user
    const hrUser = await User.findOne({ email: hrEmail, role: UserRole.HR });
    if (!hrUser) {
      res.status(404).json({ message: 'HR user not found with this email' });
      return;
    }

    // Check if already a member
    if (company.hrMembers.includes(hrUser._id)) {
      res
        .status(400)
        .json({ message: 'User is already an HR member of this company' });
      return;
    }

    // Add HR member
    company.hrMembers.push(hrUser._id);
    await company.save();

    // Update HR user's company reference
    hrUser.company = company._id;
    await hrUser.save();

    res.status(200).json({
      message: 'HR member added successfully',
      company,
    });
  } catch (error: any) {
    console.error('Add HR member error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const removeHRMember = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id, hrId } = req.params;

    const company = await Company.findById(id);
    if (!company) {
      res.status(404).json({ message: 'Company not found' });
      return;
    }

    // Check if user is the admin
    if (company.admin.toString() !== userId) {
      res
        .status(403)
        .json({ message: 'Only company admin can remove HR members' });
      return;
    }

    // Remove HR member
    company.hrMembers = company.hrMembers.filter(
      memberId => memberId.toString() !== hrId
    );
    await company.save();

    // Remove company reference from HR user
    await User.findByIdAndUpdate(hrId, { $unset: { company: 1 } });

    res.status(200).json({
      message: 'HR member removed successfully',
      company,
    });
  } catch (error: any) {
    console.error('Remove HR member error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMyCompany = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const user = await User.findById(userId);
    if (!user || !user.company) {
      res
        .status(404)
        .json({ message: 'No company associated with your account' });
      return;
    }

    const company = await Company.findById(user.company)
      .populate('admin', '-password')
      .populate('hrMembers', '-password');

    res.status(200).json({ company });
  } catch (error: any) {
    console.error('Get my company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
