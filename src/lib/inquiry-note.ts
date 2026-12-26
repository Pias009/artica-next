/**
 * Adds a tool's ready-written text to the inquiry note without losing what's there: its own earlier text (`previous`)
 * is replaced where it stands, anything else (another tool's text, the buyer's own words) stays, and text that is
 * already in the note isn't added twice.
 */
export function mergeNote(note: string, next: string, previous?: string) {
  if (previous && note.includes(previous)) return note.replace(previous, () => next);
  if (note.includes(next)) return note;
  return note.trim() ? `${note.trimEnd()}\n${next}` : next;
}
