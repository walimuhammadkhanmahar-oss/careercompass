import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['submitted', 'under_review', 'shortlisted', 'rejected'];

const applicationSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
      index: true,
    },
    applicantUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    fullName: {
      type: String,
      required: [true, 'Enter your full name.'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters.'],
      maxlength: [120, 'Full name cannot exceed 120 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Enter your email address.'],
      lowercase: true,
      trim: true,
      maxlength: [180, 'Email cannot exceed 180 characters.'],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number cannot exceed 30 characters.'],
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters.'],
      default: '',
    },
    qualification: {
      type: String,
      required: [true, 'Enter your highest qualification or background.'],
      trim: true,
      maxlength: [200, 'Qualification cannot exceed 200 characters.'],
    },
    resumeUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Resume / portfolio link cannot exceed 500 characters.'],
      default: '',
    },
    coverMessage: {
      type: String,
      trim: true,
      maxlength: [2000, 'Cover message cannot exceed 2000 characters.'],
      default: '',
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'submitted',
      required: true,
    },
    reviewerNote: {
      type: String,
      trim: true,
      maxlength: [500, 'Reviewer note cannot exceed 500 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications for the same opportunity by email
applicationSchema.index({ opportunity: 1, email: 1 }, { unique: true });
applicationSchema.index({ createdAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
