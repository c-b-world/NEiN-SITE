# Security Specification — NEiN Official Portal Firestore Rules

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unspecified path (including `/test/connection`) is denied for all reads and writes.
2. **Draft & Private Content Isolation**: Non-admin visitors can ONLY read or list `/articles/{articleId}` where `status == 'published'` and `/releases/{releaseId}` where `status == 'published'`. Drafts and private articles are strictly admin-only.
3. **Strict Verified Admin Writes**: All create/update/delete operations across every content collection require `request.auth != null`, `request.auth.token.email_verified == true`, AND either the bootstrapped admin email (`y0h4kun0@gmail.com`) or an active `role == 'admin'` record in `/admins/{uid}`.
4. **Immutable Ownership & Server Timestamps**: `createdBy` must equal `request.auth.uid` on create and remain unchanged on update. `serverUpdatedAt` must strictly equal `request.time` on both create and update.
5. **Path & Volumetric Bounds**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all strings enforce explicit `.size()` bounds matching `firebase-blueprint.json`, all arrays enforce explicit `.size()` and first-element type guards, and every write enforces `hasAll` + `hasOnly` / `affectedKeys().hasOnly(...)` to block shadow fields.
6. **PII Isolation & No Self-Assigned Roles**: `/admins/{uid}` contains admin email PII; read is strictly limited to `request.auth.uid == uid` or `isAdmin()`, and writes are strictly restricted to the bootstrapped admin so no user can self-assign `role: "admin"`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Rejected)
1. **Unauthenticated Article Creation**: Anonymous client calls `setDoc(/articles/hack-1, validArticle)` -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Write**: Verified regular Google user (`evil@example.com`) attempts to publish an article -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Token has `email: "y0h4kun0@gmail.com"` but `email_verified: false` -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Escalation**: Regular user writes `{ uid: selfUid, email: "evil@example.com", role: "admin" }` to `/admins/{selfUid}` -> `PERMISSION_DENIED`.
5. **Draft Leakage via Public List**: Unauthenticated client runs `getDocs(collection(db, 'articles'))` without `where('status', '==', 'published')` -> `PERMISSION_DENIED`.
6. **Draft Leakage via Direct Get**: Unauthenticated client calls `getDoc(/articles/draft-secret)` where `status == 'draft'` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection**: Admin sends valid article payload plus undeclared ghost field `{ isSuperVerified: true }` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Admin attempts write to `/articles/bad$id with spaces` or 200-char ID -> `PERMISSION_DENIED`.
9. **Denial-of-Wallet Oversized Title/Content**: Admin sends `title` of 500 chars (`> 200`) or `tags` array with 25 items (`> 12`) -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Admin sends `serverUpdatedAt: Timestamp.fromMillis(1000)` instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
11. **Immutable `createdBy` Tampering**: Admin updates an article changing `createdBy` to another UID -> `PERMISSION_DENIED`.
12. **PII Blanket Read on `/admins`**: Regular authenticated user calls `getDoc(/admins/otherUid)` or `getDocs(collection(db, 'admins'))` -> `PERMISSION_DENIED`.
