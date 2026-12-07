// Supabase returns plain error objects (not Error instances), so read `.message` structurally.
export const errorMessage = (e: unknown): string =>
  e && typeof e === 'object' && 'message' in e && typeof e.message === 'string' ? e.message : 'unknown error';
