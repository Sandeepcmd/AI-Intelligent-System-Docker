const pdfParse = require('pdf-parse-fork');
const mammoth = require('mammoth');

/**
 * Extract text from a file buffer based on file type
 * @param {Buffer} buffer - File content
 * @param {string} fileType - File extension (pdf, docx, txt)
 * @returns {string} Extracted text
 */
const extractText = async (buffer, fileType) => {
  switch (fileType.toLowerCase()) {
    case 'pdf':
      return extractFromPDF(buffer);
    case 'docx':
      return extractFromDOCX(buffer);
    case 'txt':
      return extractFromTXT(buffer);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
};

/**
 * Extract text from PDF buffer
 */
const extractFromPDF = async (buffer) => {
  const data = await pdfParse(buffer);
  return data.text;
};

/**
 * Extract text from DOCX buffer
 */
const extractFromDOCX = async (buffer) => {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
};

/**
 * Extract text from TXT buffer
 */
const extractFromTXT = (buffer) => {
  return buffer.toString('utf-8');
};

module.exports = { extractText };
