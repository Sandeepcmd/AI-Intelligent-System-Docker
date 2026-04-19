const { App, ExpressReceiver } = require('@slack/bolt');
const { generateEmbedding, generateChatCompletion } = require('./embeddingService');
const { queryVectors } = require('./pineconeService');

let slackApp = null;
let receiver = null;

/**
 * Initialize Slack Bolt app with Express receiver
 * @param {import('express').Express} expressApp - Express app instance
 * @returns {{ slackApp: App, receiver: ExpressReceiver }}
 */
const initializeSlack = (expressApp) => {
  if (!process.env.SLACK_BOT_TOKEN || !process.env.SLACK_SIGNING_SECRET) {
    console.warn('⚠️ Slack credentials not configured — Slack integration disabled');
    return null;
  }

  receiver = new ExpressReceiver({
    signingSecret: process.env.SLACK_SIGNING_SECRET,
    endpoints: '/api/slack/events',
    app: expressApp,
  });

  slackApp = new App({
    token: process.env.SLACK_BOT_TOKEN,
    receiver,
  });

  // Handle app_mention events
  slackApp.event('app_mention', async ({ event, say }) => {
    try {
      const question = event.text.replace(/<@[A-Z0-9]+>/g, '').trim();

      if (!question) {
        await say('👋 Hi! Ask me a question and I\'ll search our knowledge base for you.');
        return;
      }

      await say('🔍 Searching our knowledge base...');

      // Generate embedding for the question
      const queryEmbedding = await generateEmbedding(question);

      // Search across all namespaces (we use a default namespace for Slack)
      const matches = await queryVectors(queryEmbedding, 'default', 5);

      if (matches.length === 0) {
        await say('I couldn\'t find relevant information in our knowledge base. Please try rephrasing your question.');
        return;
      }

      // Build context from top matches
      const context = matches
        .map((m) => m.metadata?.text || '')
        .filter(Boolean)
        .join('\n\n---\n\n');

      // Generate answer using GPT
      const answer = await generateChatCompletion([
        {
          role: 'system',
          content: `You are an AI assistant for an organization. Answer questions based on the provided context from company documents. If the context doesn't contain enough information, say so clearly. Be concise and helpful.`,
        },
        {
          role: 'user',
          content: `Context from company documents:\n${context}\n\nQuestion: ${question}`,
        },
      ]);

      await say(`📚 *Answer:*\n${answer}`);
    } catch (error) {
      console.error('❌ Slack event error:', error.message);
      await say('Sorry, I encountered an error processing your question. Please try again.');
    }
  });

  console.log('🤖 Slack bot initialized');
  return { slackApp, receiver };
};

module.exports = { initializeSlack };
