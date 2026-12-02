# L'ÉCRIN Firestore Security Specification

## 1. Data Invariants
1. Every document under `/stories/{storyId}` must have a valid alphanumeric/hyphen/underscore `storyId` matching `^[a-zA-Z0-9_\-]+$` (max 128 chars) and `data.id == storyId`.
2. Every story write requires an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`), and `ownerUid` must equal `request.auth.uid` on create and remain immutable on update.
3. Unauthenticated or reader browsers may only `get` or `list` stories whose `status == 'published'`. Drafts, pending reviews, revision requests, rejected, and unpublished stories are visible only to the verified `ownerUid` or the Admin.
4. Only the Admin (`isAdmin()`) may approve/publish (`status == 'published'`) or delete any story, or write tombstones under `/deleted_stories/{storyId}`.
5. Non-admin writers may only create stories with `status in ['draft', 'pending_review']` and may only update their own stories (`existing().ownerUid == request.auth.uid`) using explicit allowed keys, never self-promoting a non-published story to `'published'`.
6. Verified signed-in readers may only append/update `reviews`, `rating`, `ratingCount`, and `updatedAtServer` on an already `'published'` story.
7. All timestamps (`createdAtServer`, `updatedAtServer`, `deletedAtServer`) must strictly equal `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: `{ id: 'hack', title: 'X', status: 'published' }` without auth -> `PERMISSION_DENIED`.
2. **Unverified Email Create**: Same payload with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Owner Spoofing**: Writer A creates story with `ownerUid: 'writer_B'` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field**: Admin/Writer sends `{ ...validStory, isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects unknown key).
5. **Self-Publish Bypass**: Writer creates or updates story with `status: 'published'` when previously `'pending_review'` -> `PERMISSION_DENIED`.
6. **Cross-Writer Update**: Writer A attempts to edit Writer B's story -> `PERMISSION_DENIED`.
7. **OwnerUid Mutation**: Writer updates `ownerUid` on existing story -> `PERMISSION_DENIED`.
8. **CreatedAtServer Tampering**: Writer modifies `createdAtServer` on update or sets arbitrary timestamp on create -> `PERMISSION_DENIED`.
9. **ID Poisoning**: Document ID of 500 chars or containing spaces/slashes -> `PERMISSION_DENIED` (`isValidId`).
10. **Oversized Payload / DoW**: `title` > 200 chars or `description` > 3000 chars or `coverImage` > 350KB -> `PERMISSION_DENIED`.
11. **Draft Scraping (`list`)**: Unauthenticated client queries `collection(db, 'stories')` without `where('status', '==', 'published')` -> `PERMISSION_DENIED`.
12. **Tombstone Tampering**: Non-admin attempts to write to `/deleted_stories/{storyId}` -> `PERMISSION_DENIED`.
