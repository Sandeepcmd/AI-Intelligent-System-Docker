const EmployeeSkill = require('../models/EmployeeSkill');
const User = require('../models/User');
const { generateEmbedding } = require('../services/embeddingService');

/**
 * POST /api/expertise/search
 * Search for employees with specific expertise
 */
const searchExpertise = async (req, res, next) => {
  try {
    const { query } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const organizationId = req.user.organizationId;

    // Generate embedding for the search query
    const queryEmbedding = await generateEmbedding(query);

    // Get all employee skills for the organization
    const employeeSkills = await EmployeeSkill.find({ organizationId })
      .populate('userId', 'name email role');

    if (employeeSkills.length === 0) {
      return res.json({ experts: [], message: 'No employee skills data found' });
    }

    // Calculate cosine similarity for each employee
    const results = employeeSkills
      .filter((es) => es.skillEmbedding && es.skillEmbedding.length > 0)
      .map((es) => {
        const similarity = cosineSimilarity(queryEmbedding, es.skillEmbedding);

        // Also check for keyword matches in skill names
        const queryWords = query.toLowerCase().split(/\s+/);
        const matchedSkills = es.skills.filter((s) =>
          queryWords.some((word) => s.name.toLowerCase().includes(word))
        );

        return {
          user: es.userId,
          skills: es.skills,
          expertiseScore: es.expertiseScore,
          relevanceScore: Math.round(similarity * 100) / 100,
          matchedSkills: matchedSkills.map((s) => s.name),
          combinedScore: similarity * 0.6 + (matchedSkills.length > 0 ? 0.4 : 0),
        };
      })
      .sort((a, b) => b.combinedScore - a.combinedScore)
      .slice(0, 10); // Top 10 experts

    res.json({ experts: results, query });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/expertise/skills
 * Get all skills for the current user
 */
const getMySkills = async (req, res, next) => {
  try {
    const skills = await EmployeeSkill.findOne({ userId: req.user._id });
    res.json({ skills: skills || { skills: [], expertiseScore: 0 } });
  } catch (error) {
    next(error);
  }
};

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

module.exports = { searchExpertise, getMySkills };
