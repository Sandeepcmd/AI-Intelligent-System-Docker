const ChatHistory = require('../models/ChatHistory');
const { generateEmbedding, generateChatCompletion } = require('../services/embeddingService');
const { queryVectors } = require('../services/pineconeService');

/**
 * POST /api/chat/query
 * Ask a question — RAG pipeline
 */
const queryChat = async (req, res, next) => {
  try {
    const { question } = req.body;

    if (!question || question.trim().length === 0) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const namespace = req.user.organizationId.toString();

    // Step 1: Generate embedding for the question
    const queryEmbedding = await generateEmbedding(question);

    // Step 2: Search Pinecone for top relevant chunks
    const matches = await queryVectors(queryEmbedding, namespace, 5);

    // Step 3: Build context from matched chunks
    let context = '';
    const sources = [];

    if (matches.length > 0) {
      context = matches
        .map((match) => {
          if (match.metadata?.documentName) {
            sources.push({
              documentName: match.metadata.documentName,
              score: Math.round(match.score * 100) / 100,
            });
          }
          return match.metadata?.text || '';
        })
        .filter(Boolean)
        .join('\n\n---\n\n');
    }

    // Step 4: Generate answer using GPT-4o
    const systemPrompt = context
      ? `You are an AI assistant for an organization. Answer questions based on the provided context from company documents. If the context doesn't fully answer the question, say what you can and note what's missing. Be accurate, concise, and professional. Format your responses with markdown when appropriate.`
      : `You are an AI assistant for an organization. The user asked a question but no relevant documents were found in the knowledge base. Let the user know and try to provide general guidance if possible.`;

    const userPrompt = context
      ? `Context from company documents:\n${context}\n\nQuestion: ${question}`
      : `No relevant documents found.\n\nQuestion: ${question}`;

    const answer = await generateChatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    // Step 5: Save to chat history
    const chatEntry = await ChatHistory.create({
      question,
      answer,
      sources: [...new Map(sources.map((s) => [s.documentName, s])).values()], // deduplicate
      userId: req.user._id,
      organizationId: req.user.organizationId,
    });

    res.json({
      answer,
      sources: chatEntry.sources,
      chatId: chatEntry._id,
    });
  } catch (error) {
    // Handle OpenAI specific errors with clear messages
    const errMsg = error.message || '';
    if (errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('rate_limit')) {
      return res.status(429).json({
        error: 'OpenAI API quota exceeded. Please add credits at platform.openai.com/settings/organization/billing',
      });
    }
    if (errMsg.includes('401') || errMsg.includes('Incorrect API key')) {
      return res.status(401).json({
        error: 'Invalid OpenAI API key. Please check your OPENAI_API_KEY in .env',
      });
    }
    next(error);
  }
};

/**
 * GET /api/chat/history
 * Get chat history for the current user
 */
const getChatHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const history = await ChatHistory.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await ChatHistory.countDocuments({ userId: req.user._id });

    res.json({
      history,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { queryChat, getChatHistory };
