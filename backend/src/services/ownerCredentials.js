import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export function createOwnerCredential() {
  return randomBytes(32).toString('base64url');
}

export function hashOwnerCredential(credential) {
  return createHash('sha256').update(credential).digest('hex');
}

export function hasValidOwnerCredential(invitation, credential) {
  if (!invitation?.ownerCredentialHash || typeof credential !== 'string') return false;
  const expected = Buffer.from(invitation.ownerCredentialHash, 'hex');
  const actual = Buffer.from(hashOwnerCredential(credential), 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function publicInvitation(invitation) {
  if (!invitation) return invitation;
  const publicData = { ...invitation };
  delete publicData.ownerCredentialHash;
  return publicData;
}
