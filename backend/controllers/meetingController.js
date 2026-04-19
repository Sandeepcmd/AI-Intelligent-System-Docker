const multer = require('multer');
const path = require('path');
const Meeting = require('../models/Meeting');
const { uploadFile, deleteFile } = require('../services/s3Service');
const { transcribeAudio } = require('../services/whisperService');
const { generateChatCompletion } = require('../services/embeddingService');
const { extractSkills, updateEmployeeSkills } = require('../services/skillExtractionService');

// Multer config for audio files
const audioStorage = multer.memoryStorage();
const audioUpload = multer({
  storage: audioStorage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.mp3', '.wav', '.m4a'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only MP3, WAV, and M4A files are allowed'));
    }
  },
});

/**
 * POST /api/meetings/upload
 * Upload meeting audio, transcribe, and summarize
 */
const uploadMeeting = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Meeting title is required' });
    }

    const { originalname, buffer, mimetype } = req.file;

    // Step 1: Upload audio to S3
    const { key, url } = await uploadFile(buffer, originalname, mimetype, 'meetings');

    // Create meeting record with processing status
    const meeting = await Meeting.create({
      title,
      audioUrl: url,
      s3Key: key,
      status: 'processing',
      uploadedBy: req.user._id,
      organizationId: req.user.organizationId,
    });

    // Return immediately, process in background
    res.status(201).json({
      message: 'Meeting audio uploaded. Processing started.',
      meeting,
    });

    // Background processing
    processMeeting(meeting._id, buffer, originalname, req.user._id, req.user.organizationId);
  } catch (error) {
    next(error);
  }
};

/**
 * Background meeting processing
 */
const processMeeting = async (meetingId, audioBuffer, originalName, userId, organizationId) => {
  try {
    // Step 2: Transcribe using Whisper
    console.log(`🎙️ Transcribing meeting: ${meetingId}`);
    const transcript = await transcribeAudio(audioBuffer, originalName);

    // Step 3: Summarize using GPT-4o
    const summaryPrompt = `Analyze the following meeting transcript and provide:

1. **Summary**: A concise summary of the meeting (2-3 paragraphs)
2. **Action Items**: A list of specific action items with assignees and deadlines if mentioned
3. **Key Decisions**: A list of key decisions made during the meeting

Format your response as JSON with this structure:
{
  "summary": "...",
  "actionItems": [{"item": "...", "assignee": "...", "deadline": "..."}],
  "keyDecisions": ["..."]
}

Transcript:
${transcript.substring(0, 15000)}`;

    const summaryResponse = await generateChatCompletion([
      {
        role: 'system',
        content: 'You are an expert meeting analyst. Always respond with valid JSON only.',
      },
      { role: 'user', content: summaryPrompt },
    ], 3000);

    let parsed;
    try {
      let cleaned = summaryResponse.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      }
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = {
        summary: summaryResponse,
        actionItems: [],
        keyDecisions: [],
      };
    }

    // Update meeting record
    await Meeting.findByIdAndUpdate(meetingId, {
      transcript,
      summary: parsed.summary,
      actionItems: parsed.actionItems || [],
      keyDecisions: parsed.keyDecisions || [],
      status: 'completed',
    });

    // Extract skills from transcript
    const skills = await extractSkills(transcript);
    if (skills.length > 0) {
      await updateEmployeeSkills(userId, organizationId, skills, `Meeting: ${meetingId}`);
    }

    console.log(`✅ Meeting processed: ${meetingId}`);
  } catch (error) {
    console.error(`❌ Meeting processing failed: ${meetingId}`, error.message);
    require('fs').writeFileSync('meeting_error.txt', error.stack || error.message);
    await Meeting.findByIdAndUpdate(meetingId, { status: 'failed' });
  }
};

/**
 * GET /api/meetings
 * List all meetings for the user's organization
 */
const getMeetings = async (req, res, next) => {
  try {
    const meetings = await Meeting.find({ organizationId: req.user.organizationId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ meetings, count: meetings.length });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/meetings/:id
 * Get a single meeting by ID
 */
const getMeetingById = async (req, res, next) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    }).populate('uploadedBy', 'name email');

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    res.json({ meeting });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/meetings/:id
 * Delete a meeting from S3 and MongoDB
 */
const deleteMeeting = async (req, res, next) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    // Attempt to delete audio file from S3
    try {
      await deleteFile(meeting.s3Key);
    } catch (err) {
      console.warn(`Failed to delete S3 file ${meeting.s3Key}:`, err.message);
    }

    // Delete from MongoDB
    await Meeting.findByIdAndDelete(meeting._id);

    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { audioUpload, uploadMeeting, getMeetings, getMeetingById, deleteMeeting };
