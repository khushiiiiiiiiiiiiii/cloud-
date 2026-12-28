# Security Specification — Six Eyes Cloud & DevOps Academy

## 1. Data Invariants
- Every document lives strictly under `/users/{userId}/...` where `userId == request.auth.uid` and `request.auth.token.email_verified == true`.
- `UserProfile.userId`, `Flashcard.ownerId`, `StudyNote.ownerId`, and `QuizAttempt.ownerId` must equal `request.auth.uid` on create and remain immutable on update.
- `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on create and update.
- All document IDs (`userId`, `profileId`, `cardId`, `noteId`, `attemptId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- No raw images or unbounded arrays are stored in Firestore (`checkedTopics <= 100`, `completedUnits <= 10`, `keyConcepts <= 20`).
- `QuizAttempt` records are append-only (updates disallowed; only owner can delete).
- `StudyNote` records are immutable after creation (only owner can delete).
- No global blanket reads or unauthenticated writes exist anywhere.

## 2. Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on Profile Create**: `{ userId: "victim-uid", displayName: "Eve", ... }`
2. **Shadow Field Injection on Profile**: `{ userId: "<uid>", isAdmin: true, ... }`
3. **Unverified Email Token Attack**: Authenticated user with `email_verified: false` attempting create/read.
4. **Client Timestamp Forgery**: `createdAt` set to a client past/future date instead of `request.time`.
5. **Immutable Owner Tampering on Flashcard Update**: Updating `ownerId` to another UID.
6. **Value Poisoning on Flashcard Mastery**: `{ masteryLevel: 999 }` (outside 0..5).
7. **Oversized Array Attack on Checked Topics**: `checkedTopics` with 101 items.
8. **ID Poisoning Attack**: Document ID containing spaces, slashes, or 200+ characters.
9. **Cross-User Read Attempt**: User A calling `get` or `list` on `/users/userB/notes`.
10. **Quiz Score Tampering**: Creating a `QuizAttempt` with `score: 150` or `correctCount > totalQuestions`.
11. **Mutating Immutable Quiz Attempt**: Calling `update` on `/users/<uid>/quizAttempts/<id>`.
12. **Note Raw Blob Injection**: Creating a `StudyNote` with `explanation` > 10,000 characters.
