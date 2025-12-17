import mongoose, { Document, Schema } from 'mongoose';

export interface ISalaryRange {
  min: number;
  max: number;
  currency: string;
}

export interface IJob extends Document {
  title: string;
  description: string;
  skills: string[];
  salaryRange: ISalaryRange;
  company: mongoose.Types.ObjectId;
  postedBy: mongoose.Types.ObjectId;
  location: string;
  jobType: string;
  experienceLevel: string;
  status: string;
  applicationsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const SalaryRangeSchema = new Schema<ISalaryRange>({
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
});

const JobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    skills: [
      {
        type: String,
        required: true,
      },
    ],
    salaryRange: {
      type: SalaryRangeSchema,
      required: true,
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    postedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'],
      default: 'full-time',
    },
    experienceLevel: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead'],
      default: 'mid',
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft'],
      default: 'active',
    },
    applicationsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search optimization
JobSchema.index({ title: 'text', description: 'text', skills: 'text' });

export default mongoose.model<IJob>('Job', JobSchema);
