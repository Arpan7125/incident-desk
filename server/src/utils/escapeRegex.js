/** Escapes regex symbols so that user input is matched as plain text. */
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
