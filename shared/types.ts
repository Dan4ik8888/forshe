// Shared types between frontend, backend, and mobile

export interface Invitation {
  id: string;
  senderName: string;
  recipientName: string;
  message: string;
  locations: Location[];
  currentStep: 1 | 2 | 3 | 4;
  responses: Responses;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  type: LocationType;
  icon: string;
  romantic: boolean;
  address?: string;
  custom?: boolean;
}

export type LocationType =
  | 'park'
  | 'rooftop'
  | 'waterfront'
  | 'cinema'
  | 'workshop'
  | 'boat'
  | 'restaurant'
  | 'cafe'
  | 'museum'
  | 'custom'
  | 'other';

export interface Responses {
  checklist?: Record<string, boolean>;
  dateTime?: string; // ISO 8601
  location?: Location;
  customLocation?: string;
  declinedAt?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  required: boolean;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: string;
}

export interface PushSubscription {
  id: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  userId?: string;
  createdAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// WebSocket Events
export interface SocketEvents {
  // Client -> Server
  'join:invitation': (invitationId: string) => void;
  'step:change': (data: StepChangeData) => void;
  'checklist:update': (data: ChecklistUpdateData) => void;
  'datetime:select': (data: DateTimeSelectData) => void;
  'location:select': (data: LocationSelectData) => void;
  'typing:start': (data: TypingData) => void;
  'typing:stop': (data: TypingData) => void;
  'ping': () => void;

  // Server -> Client
  'invitation:created': (invitation: Invitation) => void;
  'invitation:updated': (invitation: Invitation) => void;
  'invitation:declined': (invitation: Invitation) => void;
  'user:joined': (data: UserJoinedData) => void;
  'user:left': (data: UserLeftData) => void;
  'step:changed': (data: StepChangeData) => void;
  'checklist:updated': (data: ChecklistUpdateData) => void;
  'datetime:selected': (data: DateTimeSelectData) => void;
  'location:selected': (data: LocationSelectData) => void;
  'user:typing': (data: TypingData) => void;
  'user:stoppedTyping': (data: TypingData) => void;
  'pong': (data: PongData) => void;
  'error': (error: SocketError) => void;
}

export interface StepChangeData {
  invitationId: string;
  step: number;
  responses: Responses;
  by: string;
}

export interface ChecklistUpdateData {
  invitationId: string;
  itemId: string;
  checked: boolean;
  by: string;
}

export interface DateTimeSelectData {
  invitationId: string;
  dateTime: string;
}

export interface LocationSelectData {
  invitationId: string;
  location: Location;
}

export interface TypingData {
  invitationId: string;
  socketId: string;
}

export interface UserJoinedData {
  invitationId: string;
  socketId: string;
}

export interface UserLeftData {
  invitationId: string;
  socketId: string;
}

export interface PongData {
  timestamp: number;
}

export interface SocketError {
  message: string;
  code?: string;
}

// Push Notification Payload
export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  data?: Record<string, any>;
  actions?: PushAction[];
  requireInteraction?: boolean;
  vibrate?: number[];
  timestamp?: number;
}

export interface PushAction {
  action: string;
  title: string;
  icon?: string;
}

// Date/Time Helpers
export interface DateTimePickerValue {
  year: number;
  month: number; // 0-11
  day: number;
  hour: number;
  minute: number;
}

// Theme Types
export interface ThemeColors {
  cream: string;
  pink: string;
  mint: string;
  creamDark: string;
  pinkDark: string;
  mintDark: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textLight: string;
}

export const DEFAULT_THEME: ThemeColors = {
  cream: '#FFEDA8',
  pink: '#FC89AC',
  mint: '#9FE2BF',
  creamDark: '#F5E090',
  pinkDark: '#F07095',
  mintDark: '#8AD4AA',
  primary: '#FC89AC',
  secondary: '#FFEDA8',
  accent: '#9FE2BF',
  background: '#FFFDF5',
  surface: '#FFFFFF',
  text: '#2D2D2D',
  textLight: '#6B6B6B',
};

// Default Data
export const DEFAULT_CHECKLIST_ITEMS: ChecklistItem[] = [
  { id: '1', text: 'Быть как всегда самой красивой 💖', required: true },
  { id: '2', text: 'Быть самой умной 🧠', required: true },
  { id: '3', text: 'Быть самой обворожительной ✨', required: true },
  { id: '4', text: 'Обязательно быть радостной и готовой вместе провести время 😊', required: true },
  { id: '5', text: 'Принести хорошее настроение ☀️', required: false },
  { id: '6', text: 'Быть открытой для новых впечатлений 🌈', required: false },
  { id: '7', text: 'Согласиться на спонтанные приключения 🎢', required: false },
  { id: '8', text: 'Обещать не уходить до самого рассвета 🌅', required: false },
];

export const DEFAULT_LOCATIONS: Location[] = [
  { id: '1', name: 'Пикник в парке Горького', type: 'park', icon: '🌳', romantic: true, address: 'Парк Горького, Москва' },
  { id: '2', name: 'Ужин на крыше с видом на город', type: 'rooftop', icon: '🌆', romantic: true, address: 'Крыша O2 Lounge, Москва' },
  { id: '3', name: 'Прогулка по набережной закатом', type: 'waterfront', icon: '🌅', romantic: true, address: 'Набережная реки Москвы' },
  { id: '4', name: 'Кино под открытым небом', type: 'cinema', icon: '🎬', romantic: true, address: 'Парк Зарядье, Москва' },
  { id: '5', name: 'Мастер-класс по гончарному делу', type: 'workshop', icon: '🏺', romantic: false, address: 'Студия "Гончар", Москва' },
  { id: '6', name: 'Катание на лодке', type: 'boat', icon: '🚤', romantic: true, address: 'Речной вокзал, Москва' },
  { id: 'custom', name: 'Собственное место', type: 'custom', icon: '✨', romantic: false, address: '', custom: true },
];