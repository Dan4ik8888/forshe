import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = join(__dirname, '../../data');
const INVITATIONS_FILE = join(DATA_DIR, 'invitations.json');
const NOTIFICATIONS_FILE = join(DATA_DIR, 'notifications.json');
const LOCATIONS_FILE = join(DATA_DIR, 'locations.json');
const USERS_FILE = join(DATA_DIR, 'users.json');
const SUBSCRIPTIONS_FILE = join(DATA_DIR, 'push_subscriptions.json');

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

async function readJSON(filePath, defaultValue = []) {
  let data;
  try {
    data = await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    if (error.code === 'ENOENT') return defaultValue;
    throw error;
  }

  let parsed;
  try {
    parsed = JSON.parse(data);
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error.message}`);
  }
  if (!Array.isArray(parsed)) {
    throw new Error(`Invalid JSON in ${filePath}: expected an array`);
  }
  return parsed;
}

async function writeJSON(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function initializeDatabase() {
  await ensureDataDir();

  // Initialize files with defaults if they don't exist
  const [invitations, notifications, locations, users, subscriptions] = await Promise.all([
    readJSON(INVITATIONS_FILE, []),
    readJSON(NOTIFICATIONS_FILE, []),
    readJSON(LOCATIONS_FILE, getDefaultLocations()),
    readJSON(USERS_FILE, []),
    readJSON(SUBSCRIPTIONS_FILE, [])
  ]);

  if (invitations.length === 0) await writeJSON(INVITATIONS_FILE, []);
  if (notifications.length === 0) await writeJSON(NOTIFICATIONS_FILE, []);
  if (locations.length === 0) await writeJSON(LOCATIONS_FILE, getDefaultLocations());
  if (users.length === 0) await writeJSON(USERS_FILE, []);
  if (subscriptions.length === 0) await writeJSON(SUBSCRIPTIONS_FILE, []);

  console.log('✅ Database initialized');
}

function getDefaultLocations() {
  return [
    { id: '1', name: 'Пикник в парке Горького', type: 'park', icon: '🌳', romantic: true },
    { id: '2', name: 'Ужин на крыше с видом на город', type: 'rooftop', icon: '🌆', romantic: true },
    { id: '3', name: 'Прогулка по набережной закатом', type: 'waterfront', icon: '🌅', romantic: true },
    { id: '4', name: 'Кино под открытым небом', type: 'cinema', icon: '🎬', romantic: true },
    { id: '5', name: 'Мастер-класс по гончарному делу', type: 'workshop', icon: '🏺', romantic: false },
    { id: '6', name: 'Катание на лодке', type: 'boat', icon: '🚤', romantic: true },
    { id: '7', name: 'Собственное место', type: 'custom', icon: '✨', romantic: false }
  ];
}

// Invitations
export async function getInvitations() {
  return readJSON(INVITATIONS_FILE);
}

export async function getInvitationById(id) {
  const invitations = await getInvitations();
  return invitations.find(inv => inv.id === id);
}

export async function createInvitation(invitation) {
  const invitations = await getInvitations();
  const newInvitation = {
    id: crypto.randomUUID(),
    ...invitation,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  invitations.push(newInvitation);
  await writeJSON(INVITATIONS_FILE, invitations);
  return newInvitation;
}

export async function updateInvitation(id, updates) {
  const invitations = await getInvitations();
  const index = invitations.findIndex(inv => inv.id === id);
  if (index === -1) return null;

  const legacyDeclinedAt = invitations[index]['responses.declinedAt'];
  delete invitations[index]['responses.declinedAt'];
  invitations[index] = {
    ...invitations[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  if (legacyDeclinedAt && !invitations[index].responses?.declinedAt) {
    invitations[index].responses = {
      ...(invitations[index].responses || {}),
      declinedAt: legacyDeclinedAt
    };
  }
  await writeJSON(INVITATIONS_FILE, invitations);
  return invitations[index];
}

// Notifications
export async function getNotifications(userId) {
  const notifications = await readJSON(NOTIFICATIONS_FILE);
  return notifications.filter(n => n.userId === userId);
}

export async function createNotification(notification) {
  const notifications = await readJSON(NOTIFICATIONS_FILE);
  const newNotification = {
    id: crypto.randomUUID(),
    ...notification,
    read: false,
    createdAt: new Date().toISOString()
  };
  notifications.push(newNotification);
  await writeJSON(NOTIFICATIONS_FILE, notifications);
  return newNotification;
}

export async function markNotificationRead(id) {
  const notifications = await readJSON(NOTIFICATIONS_FILE);
  const index = notifications.findIndex(n => n.id === id);
  if (index === -1) return null;
  notifications[index].read = true;
  await writeJSON(NOTIFICATIONS_FILE, notifications);
  return notifications[index];
}

// Locations
export async function getLocations() {
  return readJSON(LOCATIONS_FILE);
}

export async function addLocation(location) {
  const locations = await getLocations();
  const newLocation = {
    id: crypto.randomUUID(),
    ...location,
    createdAt: new Date().toISOString()
  };
  locations.push(newLocation);
  await writeJSON(LOCATIONS_FILE, locations);
  return newLocation;
}

// Users
export async function getUsers() {
  return readJSON(USERS_FILE);
}

export async function getUserById(id) {
  const users = await getUsers();
  return users.find(u => u.id === id);
}

export async function createUser(user) {
  const users = await getUsers();
  const newUser = {
    id: crypto.randomUUID(),
    ...user,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  await writeJSON(USERS_FILE, users);
  return newUser;
}

// Push Subscriptions
export async function getSubscriptions() {
  return readJSON(SUBSCRIPTIONS_FILE);
}

export async function setOwnerSubscription(invitationId, subscription) {
  const subscriptions = await getSubscriptions();
  const existing = subscriptions.find(s => s.invitationId === invitationId);

  const ownerSubscription = {
    id: existing?.id || crypto.randomUUID(),
    invitationId,
    ...subscription,
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const updatedSubscriptions = subscriptions.filter(s => s.invitationId !== invitationId);
  updatedSubscriptions.push(ownerSubscription);
  await writeJSON(SUBSCRIPTIONS_FILE, updatedSubscriptions);
  return ownerSubscription;
}

export async function removeOwnerSubscription(invitationId) {
  const subscriptions = await getSubscriptions();
  const filtered = subscriptions.filter(s => s.invitationId !== invitationId);
  await writeJSON(SUBSCRIPTIONS_FILE, filtered);
}

export async function removeSubscription(endpoint) {
  const subscriptions = await getSubscriptions();
  const filtered = subscriptions.filter(s => s.endpoint !== endpoint);
  await writeJSON(SUBSCRIPTIONS_FILE, filtered);
}