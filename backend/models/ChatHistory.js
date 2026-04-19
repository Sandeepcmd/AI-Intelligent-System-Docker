const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Question is required'],
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
    },
    sources: [
      {
        documentName: String,
        score: Number,
      },
    ],
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

chatHistorySchema.index({ userId: 1, createdAt: -1 });
chatHistorySchema.index({ organizationId: 1, createdAt: -1 });

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
