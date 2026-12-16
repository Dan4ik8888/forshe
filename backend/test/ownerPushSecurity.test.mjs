import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createOwnerCredential,
  hashOwnerCredential,
  hasValidOwnerCredential,
  publicInvitation
} from '../src/services/ownerCredentials.js';
import { getVapidConfiguration } from '../src/services/vapidConfig.js';
import { selectOwnerSubscription } from '../src/services/pushService.js';

test('owner credentials are random, verifiable, and absent from public invitations', () => {
  const credential = createOwnerCredential();
  const invitation = {
    id: 'invitation-a',
    ownerCredentialHash: hashOwnerCredential(credential),
    senderName: 'Owner'
  };

  assert.notEqual(credential, createOwnerCredential());
  assert.equal(hasValidOwnerCredential(invitation, credential), true);
  assert.equal(hasValidOwnerCredential(invitation, `${credential}wrong`), false);
  assert.deepEqual(publicInvitation(invitation), { id: 'invitation-a', senderName: 'Owner' });
});

test('push selection returns only the subscription bound to the accepted invitation', () => {
  const subscriptions = [
    { type: 'web', invitationId: 'invitation-a', endpoint: 'https://push.example/a' },
    { type: 'expo', invitationId: 'invitation-b', token: 'ExponentPushToken[test]' },
    { endpoint: 'https://legacy.example/unbound' }
  ];

  assert.deepEqual(selectOwnerSubscription(subscriptions, 'invitation-b'), subscriptions[1]);
  assert.equal(selectOwnerSubscription(subscriptions, 'invitation-c'), null);
});

test('placeholder VAPID keys disable web push without preventing local startup', () => {
  assert.equal(getVapidConfiguration({
    VAPID_PUBLIC_KEY: 'your_vapid_public_key_here',
    VAPID_PRIVATE_KEY: 'your_vapid_private_key_here'
  }), null);
  assert.throws(() => getVapidConfiguration({
    VAPID_PUBLIC_KEY: 'configured-public-key',
    VAPID_PRIVATE_KEY: ''
  }), /Both valid VAPID/);
});
