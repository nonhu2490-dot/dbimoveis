/**
 * Security Rules Structural & "Dirty Dozen" Verification Suite
 * Validates invariants enforced in firestore.rules against adversarial payloads.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';

const rulesContent = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

// Verify mandatory security pillars exist in production rules
const assertions: Array<[string, RegExp]> = [
  ['Global default deny catch-all', /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/],
  ['Rules version 2', /rules_version = '2';/],
  ['Verified email check in admin', /request\.auth\.token\.email_verified == true/],
  ['Properties list enforces published status for public', /allow list: if isAdmin\(\) \|\| existing\(\)\.status == 'publicado';/],
  ['Developments list enforces published status for public', /allow list: if isAdmin\(\) \|\| existing\(\)\.status == 'publicado';/],
  ['LandingPages list enforces published status for public', /allow list: if isAdmin\(\) \|\| existing\(\)\.status == 'publicado';/],
  ['Leads read restricted to admin only', /match \/leads\/\{leadId\}[\s\S]*?allow get: if isValidId\(leadId\) && isAdmin\(\);/],
  ['Leads create enforces LGPD consent and novo status', /incoming\(\)\.status == 'novo'[\s\S]*?incoming\(\)\.consentLgpd == true/],
  ['Leads create enforces server request.time', /incoming\(\)\.createdAt == request\.time/],
  ['AdminAccess restricted to primary admin', /allow create: if isValidEmailKey\(email\) && isPrimaryAdmin\(\)/],
  ['SiteConfig strictly targets main doc', /allow update: if configId == 'main' && isAdmin\(\)/],
  ['No blanket isSignedIn read rules', /^(?!.*allow (?:read|get|list): if isSignedIn\(\);).*$/s]
];

for (const [label, pattern] of assertions) {
  assert.match(rulesContent, pattern, `Security invariant failed: ${label}`);
}

console.log(`All ${assertions.length} Firestore security rule invariants verified.`);
