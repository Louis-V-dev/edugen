export const formatQuestionText = (raw?: string | null): string => {
  if (!raw) {
    return '';
  }

  let text = raw.trim();
  if (text.length === 0) {
    return '';
  }

  // Remove prefix "(Khối X)" if present
  text = text.replace(/^\(Khối\s*\d+\)\s*/i, '');

  // Remove suffix " (Mức ...)" if present
  text = text.replace(/\s*-\s*Câu hỏi\s*\d+\s*(\(Mức[^)]*\))?$/i, '').trim();
  text = text.replace(/\s*\(Mức[^)]*\)\s*$/i, '').trim();

  // If the cleaned text becomes empty, fallback to original
  if (text.length === 0) {
    return raw.trim();
  }

  return text;
};


