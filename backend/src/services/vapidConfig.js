const PLACEHOLDER_PATTERN = /^your_vapid_(public|private)_key_here$/i;

export function getVapidConfiguration(env = process.env) {
  const publicKey = env.VAPID_PUBLIC_KEY?.trim() || '';
  const privateKey = env.VAPID_PRIVATE_KEY?.trim() || '';
  const publicKeyIsPlaceholder = PLACEHOLDER_PATTERN.test(publicKey);
  const privateKeyIsPlaceholder = PLACEHOLDER_PATTERN.test(privateKey);

  if ((!publicKey || publicKeyIsPlaceholder) && (!privateKey || privateKeyIsPlaceholder)) {
    return null;
  }
  if (!publicKey || !privateKey || publicKeyIsPlaceholder || privateKeyIsPlaceholder) {
    throw new Error('Both valid VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY values are required');
  }

  return { publicKey, privateKey };
}
