function decodeVapidKey(value) {
  const padding = '='.repeat((4 - value.length % 4) % 4);
  const base64 = `${value}${padding}`.replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from(rawData, (character) => character.charCodeAt(0));
}

export async function prepareWebPushSubscription() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    return null;
  }

  if (Notification.permission === 'default') {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;
  }
  if (Notification.permission !== 'granted') return null;

  const keyResponse = await fetch('/api/notifications/vapid-public-key');
  if (!keyResponse.ok) throw new Error('Failed to load the push public key');
  const { publicKey } = await keyResponse.json();
  if (!publicKey) return null;

  const registration = await navigator.serviceWorker.register('/service-worker.js');
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeVapidKey(publicKey),
    });
  }
  return subscription.toJSON();
}

export async function bindOwnerPush(invitationId, ownerCredential, subscription) {
  localStorage.setItem(`romantic-date-owner-credential:${invitationId}`, ownerCredential);
  if (!subscription) return false;

  const response = await fetch(
    `/api/notifications/owner/${encodeURIComponent(invitationId)}/subscribe`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Invitation-Owner-Credential': ownerCredential,
      },
      body: JSON.stringify({ subscription }),
    }
  );
  if (!response.ok) throw new Error(`Failed to bind owner push subscription (${response.status})`);
  return true;
}
