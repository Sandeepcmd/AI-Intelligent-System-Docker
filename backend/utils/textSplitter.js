/**
 * Split text into overlapping chunks for embedding
 * @param {string} text - Full text content
 * @param {number} chunkSize - Maximum characters per chunk (default 1000)
 * @param {number} overlap - Overlap between chunks (default 200)
 * @returns {string[]} Array of text chunks
 */
const splitText = (text, chunkSize = 1000, overlap = 200) => {
  if (!text || text.trim().length === 0) return [];

  // Clean the text
  const cleaned = text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned.length <= chunkSize) {
    return [cleaned];
  }

  const chunks = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = start + chunkSize;

    // Try to break at sentence boundary
    if (end < cleaned.length) {
      const slice = cleaned.substring(start, end);
      const lastPeriod = slice.lastIndexOf('. ');
      const lastNewline = slice.lastIndexOf('\n');
      const breakPoint = Math.max(lastPeriod, lastNewline);

      if (breakPoint > chunkSize * 0.5) {
        end = start + breakPoint + 1;
      }
    } else {
      end = cleaned.length;
    }

    const chunk = cleaned.substring(start, end).trim();
    if (chunk.length > 50) {
      // Skip tiny chunks
      chunks.push(chunk);
    }

    start = end - overlap;
    if (start >= cleaned.length || end >= cleaned.length) break;
  }

  return chunks;
};

module.exports = { splitText };
