/**
 * Security rules test matrix for Six Eyes Cloud & DevOps Academy.
 * Documents the Dirty Dozen adversarial payloads validated against firestore.rules.
 */
export const dirtyDozenCases = [
  { name: 'Identity spoofing on profile create', path: '/users/alice/profile/main', payload: { userId: 'bob' }, expect: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection on profile', path: '/users/alice/profile/main', payload: { userId: 'alice', isAdmin: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Unverified email token attack', path: '/users/alice/profile/main', payload: { emailVerified: false }, expect: 'PERMISSION_DENIED' },
  { name: 'Client timestamp forgery', path: '/users/alice/flashcards/c1', payload: { createdAt: '2020-01-01T00:00:00Z' }, expect: 'PERMISSION_DENIED' },
  { name: 'Immutable owner tampering', path: '/users/alice/flashcards/c1', payload: { ownerId: 'bob' }, expect: 'PERMISSION_DENIED' },
  { name: 'Value poisoning on masteryLevel', path: '/users/alice/flashcards/c1', payload: { masteryLevel: 999 }, expect: 'PERMISSION_DENIED' },
  { name: 'Oversized checkedTopics array', path: '/users/alice/profile/main', payload: { checkedTopicsCount: 101 }, expect: 'PERMISSION_DENIED' },
  { name: 'ID poisoning with invalid characters', path: '/users/alice/flashcards/bad id/../../x', payload: {}, expect: 'PERMISSION_DENIED' },
  { name: 'Cross-user list attempt', path: '/users/bob/notes', payload: { authUid: 'alice' }, expect: 'PERMISSION_DENIED' },
  { name: 'Quiz score out of bounds', path: '/users/alice/quizAttempts/a1', payload: { score: 150 }, expect: 'PERMISSION_DENIED' },
  { name: 'Mutating append-only quiz attempt', path: '/users/alice/quizAttempts/a1', payload: { op: 'update', score: 100 }, expect: 'PERMISSION_DENIED' },
  { name: 'Note oversized explanation blob', path: '/users/alice/notes/n1', payload: { explanationLength: 10001 }, expect: 'PERMISSION_DENIED' },
] as const;
