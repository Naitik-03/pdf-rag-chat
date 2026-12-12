function chunkText(text, chunkSize = 1000, overlap = 200) {
  if (!text || text.trim().length === 0) return [];

  const cleaned = text.replace(/\n{3,}/g, '\n\n').trim();
  const chunks  = [];
  let start     = 0;
  let index     = 0;

  while (start < cleaned.length) {
    const end   = Math.min(start + chunkSize, cleaned.length);
    const slice = cleaned.slice(start, end).trim();

    if (slice.length > 0) {
      chunks.push({ text: slice, chunkIndex: index });
      index++;
    }

    start += chunkSize - overlap;
  }

  return chunks;
}

module.exports = chunkText;
