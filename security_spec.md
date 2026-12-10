# Security Specification — D.BLANK IMÓVEIS Firestore Rules

## 1. Data Invariants
1. **Public vs Private Catalog**: Only documents in `properties`, `developments`, and `landingPages` with `status == 'publicado'` may be read (`get` or `list`) by unauthenticated visitors. Drafts (`rascunho`) and hidden (`oculto`) records are strictly restricted to verified admins.
2. **PII Isolation**: `leads` contain customer phone numbers, emails, and messages. Visitors may `create` a lead only with `consentLgpd == true`, `status == 'novo'`, and server timestamp `request.time`. Only verified admins may `get`, `list`, `update`, or `delete` leads.
3. **Strict Admin Identity**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped primary admin email (`nonhu2490@gmail.com`) or an explicit document in `/adminAccess/{email}`. Self-escalation to `adminAccess` is blocked.
4. **Immutable Creation Timestamps**: `createdAt` cannot be modified on update; `updatedAt` must equal `request.time`.
5. **Bounded Arrays & Strings**: Every string has an explicit `.size()` bound and arrays (`photos`, `features`, `floorplans`, `typologies`) have bounded `.size()` caps to prevent document bloat and resource exhaustion.

## 2. "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Lead Create**: Sending `{ ..., isAdmin: true }` to `/leads/{id}` -> rejected by `keys().hasOnly(...)`.
2. **Unconsented Lead Create**: Sending `consentLgpd: false` to `/leads/{id}` -> rejected by `data.consentLgpd == true`.
3. **Backdated Timestamp Spoof**: Sending `createdAt: <past_timestamp>` on `/leads/{id}` or `/analyticsEvents/{id}` -> rejected by `createdAt == request.time`.
4. **Status Shortcutting on Lead Create**: Sending `status: 'convertido'` on `/leads/{id}` create -> rejected by `data.status == 'novo'`.
5. **Unauthenticated PII Read**: Calling `get` or `list` on `/leads` without admin auth -> rejected by `isAdmin()`.
6. **Draft / Hidden Property Scrape**: Calling `list` on `/properties` without `where('status', '==', 'publicado')` -> rejected by `resource.data.status == 'publicado'`.
7. **Unverified Email Spoof**: Authenticated user with `email_verified: false` claiming admin email -> rejected by `request.auth.token.email_verified == true`.
8. **Self-Service Privilege Escalation**: Authenticated non-admin writing to `/adminAccess/attacker@example.com` -> rejected by `isPrimaryAdmin()`.
9. **Path ID Poisoning**: Creating a document with a 1500-char ID or invalid characters (`../etc`) -> rejected by `isValidId()`.
10. **Unbounded Array / Resource Exhaustion**: Sending 500 photos or a 100KB description -> rejected by `photos.size() <= 40` and `description.size() <= 12000`.
11. **Analytics Tampering**: Updating or deleting an existing `/analyticsEvents/{id}` document -> rejected (`allow update: if false; allow delete: if isAdmin();`).
12. **Public Config Defacement**: Unauthenticated or non-admin write to `/siteConfig/main` -> rejected by `isAdmin()`.
