const { generateEmbedding, generateChatCompletion } = require('../services/embeddingService');
const { queryVectors } = require('../services/pineconeService');

/**
 * POST /api/slack/events
 * Handle Slack events (alternative to Bolt SDK if using webhooks directly)
 */
const handleSlackEvents = async (req, res, next) => {
  try {
    // Handle Slack URL verification challenge
    if (req.body.type === 'url_verification') {
      return res.json({ challenge: req.body.challenge });
    }

    // Handle event callbacks
    if (req.body.type === 'event_callback') {
      const event = req.body.event;

      // Respond immediately to avoid Slack retry
      res.status(200).json({ ok: true });

      // Process app_mention events
      if (event.type === 'app_mention') {
        await processSlackQuestion(event);
      }

      return;
    }

    res.status(200).json({ ok: true });
  } catch (error) {
    next(error);
  }
};

/**
 * Process a question from Slack
 */
const processSlackQuestion = async (event) => {
  try {
    const question = event.text.replace(/<@[A-Z0-9]+>/gi, '').trim();

    if (!question) return;

    // Generate embedding
    const queryEmbedding = await generateEmbedding(question);

    // Search Pinecone (use default namespace for Slack)
    const matches = await queryVectors(queryEmbedding, 'default', 5);

    const context = matches
      .map((m) => m.metadata?.text || '')
      .filter(Boolean)
      .join('\n\n---\n\n');

    // Generate answer
    const answer = await generateChatCompletion([
      {
        role: 'system',
        content: 'You are an AI assistant for an organization. Answer questions based on company documents. Be concise.',
      },
      {
        role: 'user',
        content: context
          ? `Context:\n${context}\n\nQuestion: ${question}`
          : `No relevant context found. Question: ${question}`,
      },
    ]);

    // Post response back to Slack
    if (process.env.SLACK_BOT_TOKEN) {
      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.SLACK_BOT_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          channel: event.channel,
          text: `📚 *Answer:*\n${answer}`,
          thread_ts: event.ts,
        }),
      });

      const data = await response.json();
      if (!data.ok) {
        console.error('Slack post error:', data.error);
      }
    }
  } catch (error) {
    console.error('Slack processing error:', error.message);
  }
};

module.exports = { handleSlackEvents };
