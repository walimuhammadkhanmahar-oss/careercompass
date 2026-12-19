import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        'CREATE',
        'UPDATE',
        'PUBLISH',
        'UNPUBLISH',
        'REVIEW',
        'ARCHIVE',
        'DRAFT',
        'DELETE',
        'LOGIN',
        'LOGIN_FAILED',
        'LOGOUT',
        'USER_REGISTER',
        'USER_SUBMIT',
        'APPLICATION_SUBMIT',
        'APPLICATION_UPDATE',
      ],
    },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      default: null,
    },
    opportunityTitle: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    administrator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Administrator',
      default: null,
    },
    administratorEmail: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    details: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ opportunity: 1, createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
