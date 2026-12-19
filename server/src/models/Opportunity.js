import mongoose from 'mongoose';
import { CATEGORY_NAMES, OPPORTUNITY_STATUSES } from '../config/constants.js';

const categoryDetailsSchema = new mongoose.Schema(
  {
    // Jobs
    employer: { type: String, trim: true, maxlength: 150, default: '' },
    jobType: { type: String, trim: true, maxlength: 80, default: '' },
    // Government Forms
    department: { type: String, trim: true, maxlength: 150, default: '' },
    purpose: { type: String, trim: true, maxlength: 200, default: '' },
    // Scholarships & Admissions
    institution: { type: String, trim: true, maxlength: 150, default: '' },
    levelOfStudy: { type: String, trim: true, maxlength: 100, default: '' },
    fundingSummary: { type: String, trim: true, maxlength: 200, default: '' },
    programme: { type: String, trim: true, maxlength: 150, default: '' },
    intake: { type: String, trim: true, maxlength: 80, default: '' },
    // Others
    subtype: { type: String, trim: true, maxlength: 100, default: '' },
  },
  { _id: false }
);

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Enter an opportunity title.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters.'],
      maxlength: [180, 'Title cannot exceed 180 characters.'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    category: {
      type: String,
      required: [true, 'Select a category.'],
      enum: {
        values: CATEGORY_NAMES,
        message: 'Select a valid category.',
      },
    },
    benefitSummary: {
      type: String,
      required: [true, 'Enter a short benefit summary.'],
      trim: true,
      maxlength: [320, 'Benefit summary cannot exceed 320 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters.'],
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters.'],
      default: 'Not specified',
    },
    coverage: {
      type: String,
      trim: true,
      maxlength: [150, 'Coverage cannot exceed 150 characters.'],
      default: '',
    },
    eligibility: {
      type: String,
      trim: true,
      maxlength: [2000, 'Eligibility cannot exceed 2000 characters.'],
      default: '',
    },
    deadline: {
      type: Date,
      default: null,
    },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Application URL cannot exceed 500 characters.'],
      default: '',
    },
    sourceName: {
      type: String,
      trim: true,
      maxlength: [160, 'Source name cannot exceed 160 characters.'],
      default: '',
    },
    sourceUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Source URL cannot exceed 500 characters.'],
      default: '',
    },
    applicationSteps: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: [400, 'Each application step cannot exceed 400 characters.'],
        },
      ],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 15,
        message: 'You can add up to 15 application steps.',
      },
    },
    tags: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 40,
        },
      ],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 8,
        message: 'You can add up to 8 tags.',
      },
    },
    categoryDetails: {
      type: categoryDetailsSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: OPPORTUNITY_STATUSES,
      default: 'draft',
      required: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Administrator',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Administrator',
      default: null,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    submittedByEmail: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    submissionNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Administrator',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// SRS Section 20.4 & Appendix C.3 recommended indexes
opportunitySchema.index({ status: 1, publishedAt: -1, _id: -1 });
opportunitySchema.index({ category: 1, status: 1, publishedAt: -1 });
opportunitySchema.index({ city: 1, status: 1, publishedAt: -1 });
opportunitySchema.index({ deadline: 1, status: 1 });
opportunitySchema.index(
  {
    title: 'text',
    benefitSummary: 'text',
    description: 'text',
    sourceName: 'text',
    city: 'text',
  },
  {
    name: 'opportunity_search_text',
    weights: {
      title: 10,
      benefitSummary: 5,
      sourceName: 3,
      city: 3,
      description: 2,
    },
  }
);

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
