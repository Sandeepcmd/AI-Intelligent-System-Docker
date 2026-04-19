const HF_API_KEY = process.env.HF_API_KEY;
const EMBEDDING_DIMENSIONS = 384;

// ─── Hugging Face API Endpoints ───
const CHAT_URL = 'https://router.huggingface.co/novita/v3/openai/chat/completions';
const CHAT_MODEL = 'meta-llama/llama-3.1-8b-instruct';
const EMBED_URL = 'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-MiniLM-L6-v2/pipeline/feature-extraction';

/**
 * Generate embedding for a single text string
 * @param {string} text
 * @returns {number[]} Embedding vector (384 dimensions)
 */
const generateEmbedding = async (text) => {
  const cleanText = text.replace(/\n/g, ' ').trim().substring(0, 2000);

  const response = await fetch(EMBED_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HF_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ inputs: cleanText }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Embedding API error (${response.status}): ${err}`);
  }

  const result = await response.json();

  // HF returns flat array for single input
  return Array.isArray(result[0]) ? result[0] : result;
};

/**
 * Generate embeddings for multiple text chunks in batch
 * @param {string[]} texts
 * @returns {number[][]} Array of embedding vectors
 */
const generateEmbeddings = async (texts) => {
  const allEmbeddings = [];

  for (const text of texts) {
    const embedding = await generateEmbedding(text);
    allEmbeddings.push(embedding);
    // Small delay to respect free tier rate limits
    await new Promise((r) => setTimeout(r, 200));
  }

  return allEmbeddings;
};

/**
 * Generate a chat completion using Hugging Face (Llama 3.1 via Novita)
 * @param {Array} messages - Array of { role, content } objects
 * @param {number} maxTokens
 * @returns {string} Assistant response text
 */
const generateChatCompletion = async (messages, maxTokens = 1500) => {
  const response = await fetch(CHAT_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HF_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: messages,
      max_tokens: maxTokens,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Chat API error (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

module.exports = {
  generateEmbedding,
  generateEmbeddings,
  generateChatCompletion,
  EMBEDDING_DIMENSIONS,
};
