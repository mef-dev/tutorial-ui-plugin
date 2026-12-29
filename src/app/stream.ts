// The next download progress event includes any trailing incomplete record.
export function parseEvents(text: string) {
  const messages: string[] = [];
  let consumed = 0;
  for (const delimiter of text.matchAll(/\r?\n\r?\n/g)) {
    const record = text.slice(consumed, delimiter.index);
    consumed = delimiter.index + delimiter[0].length;
    const fields = record.split(/\r?\n/).filter(line => line.startsWith('data:'));
    if (fields.length) messages.push(fields.map(line => line.replace(/^data: ?/, '')).join('\n'));
  }
  return { messages, consumed };
}
