import mongoose from 'mongoose';

const agentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide an agent name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
    },
    category: {
      type: String,
      required: true,
      enum: ['content', 'productivity', 'customer-service', 'data-analysis', 'marketing', 'development', 'sales', 'other'],
    },
    icon: String,
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    capabilities: [String],
    version: {
      type: String,
      default: '1.0.0',
    },
    configuration: {
      apiEndpoint: String,
      params: mongoose.Schema.Types.Mixed,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'pending'],
      default: 'active',
    },
    usage: {
      totalExecutions: {
        type: Number,
        default: 0,
      },
      lastExecuted: Date,
    },
    ratings: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    tags: [String],
    isPublic: {
      type: Boolean,
      default: true,
    },
    // New fields for Python agent support
    isPremium: {
      type: Boolean,
      default: false,
    },
    promptGuidelines: String,
    examplePrompts: [String],
    supportedLLMs: [String],
    pythonFilePath: String,
    requirementsFilePath: String,
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search functionality
agentSchema.index({ name: 'text', description: 'text', tags: 'text' });

export default mongoose.model('Agent', agentSchema);
