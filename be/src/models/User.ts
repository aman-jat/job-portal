import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export enum UserRole {
  SUPERADMIN = 'superadmin',
  ADMIN = 'admin',
  HR = 'hr',
  JOBSEEKER = 'jobseeker',
}

export interface IExperience {
  company: string;
  position: string;
  startDate: Date;
  endDate?: Date;
  current: boolean;
  description: string;
}

export interface IProject {
  title: string;
  description: string;
  technologies: string[];
  startDate: Date;
  endDate?: Date;
  url?: string;
}

export interface ICertificate {
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate?: Date;
  credentialId?: string;
  url?: string;
}

export interface IUser extends Document {
  // Common fields
  email: string;
  password: string;
  role: UserRole;
  name: string;
  phone?: string;
  profilePicture?: string;
  createdAt: Date;
  updatedAt: Date;

  // JobSeeker specific fields
  resume?: string;
  experiences?: IExperience[];
  skills?: string[];
  projects?: IProject[];
  summary?: string;
  certificates?: ICertificate[];

  // Admin/HR specific fields
  company?: mongoose.Types.ObjectId;

  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const ExperienceSchema = new Schema<IExperience>({
  company: { type: String, required: true },
  position: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  current: { type: Boolean, default: false },
  description: { type: String, required: true },
});

const ProjectSchema = new Schema<IProject>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  technologies: [{ type: String }],
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  url: { type: String },
});

const CertificateSchema = new Schema<ICertificate>({
  name: { type: String, required: true },
  issuer: { type: String, required: true },
  issueDate: { type: Date, required: true },
  expiryDate: { type: Date },
  credentialId: { type: String },
  url: { type: String },
});

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    profilePicture: {
      type: String,
    },
    // JobSeeker fields
    resume: {
      type: String,
    },
    experiences: [ExperienceSchema],
    skills: [{ type: String }],
    projects: [ProjectSchema],
    summary: {
      type: String,
    },
    certificates: [CertificateSchema],
    // Admin/HR fields
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
