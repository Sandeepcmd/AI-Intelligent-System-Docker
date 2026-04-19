const mongoose = require('mongoose');

const employeeSkillSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    skills: [
      {
        name: {
          type: String,
          required: true,
        },
        category: {
          type: String,
          default: 'general',
        },
        confidence: {
          type: Number,
          min: 0,
          max: 1,
          default: 0.5,
        },
        sources: [String], // document names or meeting titles that evidence this skill
      },
    ],
    expertiseScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    skillEmbedding: {
      type: [Number], // stored embedding vector for skill-based search
      default: [],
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

employeeSkillSchema.index({ organizationId: 1 });
employeeSkillSchema.index({ userId: 1 });
employeeSkillSchema.index({ 'skills.name': 1 });

module.exports = mongoose.model('EmployeeSkill', employeeSkillSchema);
