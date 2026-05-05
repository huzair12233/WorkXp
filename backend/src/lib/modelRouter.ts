export function selectModel(requestType: 'chat' | 'feedback' | 'assessment'): string {
  switch (requestType) {
    case 'chat':       return 'claude-sonnet-4-20250514';
    case 'feedback':   return 'claude-haiku-4-5-20251001';
    case 'assessment': return 'claude-haiku-4-5-20251001';
  }
}
