const { generateChatCompletion, generateEmbedding } = require('./embeddingService');
const EmployeeSkill = require('../models/EmployeeSkill');

/**
 * Extract skills from text content using GPT
 * @param {string} text - Text from a document or transcript
 * @returns {Array<{name: string, category: string}>}
 */
const extractSkills = async (text) => {
  const prompt = `Analyze the following text and extract all technical skills, tools, frameworks, methodologies, and domain expertise mentioned. Return a JSON array of objects with "name" (skill name) and "category" (one of: "programming", "framework", "devops", "cloud", "database", "design", "management", "domain", "general").

Only return the JSON array, no additional text.

Text:
${text.substring(0, 4000)}`;

  const response = await generateChatCompletion([
    { role: 'system', content: 'You are a skill extraction expert. Always respond with valid JSON arrays only.' },
    { role: 'user', content: prompt },
  ]);

  try {
    // Parse the response — handle potential JSON wrapping
    let cleaned = response.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    }
    return JSON.parse(cleaned);
  } catch {
    console.warn('⚠️ Failed to parse skill extraction response:', response);
    return [];
  }
};

/**
 * Update employee skills based on extracted skills from a document/meeting
 * @param {string} userId - User ID
 * @param {string} organizationId - Organization ID
 * @param {Array<{name: string, category: string}>} newSkills - Extracted skills
 * @param {string} sourceName - Name of the source document/meeting
 */
const updateEmployeeSkills = async (userId, organizationId, newSkills, sourceName) => {
  let employeeSkill = await EmployeeSkill.findOne({ userId });

  if (!employeeSkill) {
    employeeSkill = new EmployeeSkill({
      userId,
      organizationId,
      skills: [],
      expertiseScore: 0,
    });
  }

  // Merge new skills with existing
  for (const newSkill of newSkills) {
    const existingIndex = employeeSkill.skills.findIndex(
      (s) => s.name.toLowerCase() === newSkill.name.toLowerCase()
    );

    if (existingIndex >= 0) {
      // Update confidence (more sources = higher confidence)
      const existing = employeeSkill.skills[existingIndex];
      if (!existing.sources.includes(sourceName)) {
        existing.sources.push(sourceName);
      }
      existing.confidence = Math.min(1, existing.confidence + 0.1);
    } else {
      employeeSkill.skills.push({
        name: newSkill.name,
        category: newSkill.category,
        confidence: 0.5,
        sources: [sourceName],
      });
    }
  }

  // Update expertise score (normalized count of high-confidence skills)
  const highConfidenceSkills = employeeSkill.skills.filter((s) => s.confidence >= 0.6);
  employeeSkill.expertiseScore = Math.min(100, highConfidenceSkills.length * 5);

  // Generate skill embedding from all skill names
  const skillText = employeeSkill.skills.map((s) => s.name).join(', ');
  if (skillText) {
    employeeSkill.skillEmbedding = await generateEmbedding(skillText);
  }

  await employeeSkill.save();
  return employeeSkill;
};

module.exports = { extractSkills, updateEmployeeSkills };
