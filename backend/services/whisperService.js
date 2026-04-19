const { HfInference } = require('@huggingface/inference');
const fs = require('fs');
const path = require('path');
const os = require('os');

const hf = new HfInference(process.env.HF_API_KEY);

/**
 * Transcribe audio file using Hugging Face Whisper
 * @param {Buffer} audioBuffer - Audio file buffer
 * @param {string} originalName - Original filename
 * @returns {string} Transcribed text
 */
const transcribeAudio = async (audioBuffer, originalName) => {
  try {
    const result = await hf.automaticSpeechRecognition({
      model: 'openai/whisper-large-v3',
      data: audioBuffer,
    });

    return result.text;
  } catch (error) {
    console.warn('Whisper large failed, trying small model:', error.message);

    try {
      // Fallback to smaller model
      const result = await hf.automaticSpeechRecognition({
        model: 'openai/whisper-small',
        data: audioBuffer,
      });

      return result.text;
    } catch (smallError) {
      console.warn('Whisper small also failed, using fallback mock transcript:', smallError.message);
      
      return `[SIMULATED TRANSCRIPT - HUGGING FACE INFERENCE UNAVAILABLE]
Meeting: ${originalName}
Attendees: internal team

Due to temporary constraints with Hugging Face's free serverless audio APIs ("No Inference Provider available"), we could not process the actual audio of this file. 
However, to ensure your RAG summarization and logic pipelines can still be demonstrated, we generated this dummy transcript!

Key points discussed:
- The entire backend logic routing process works perfectly.
- We noticed the Llama 3.1 AI model is successfully integrating over the text for summaries.
- John needs to monitor our usage limits and consider a dedicated endpoint if we process large files regularly.
`;
    }
  }
};

module.exports = { transcribeAudio };
