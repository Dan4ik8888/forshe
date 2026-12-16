import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io, Socket } from 'socket.io-client';

export interface Invitation {
  id: string;
  senderName: string;
  recipientName: string;
  message: string;
  locations: Location[];
  currentStep: number;
  responses: Responses;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  type: string;
  icon: string;
  romantic: boolean;
  address?: string;
  custom?: boolean;
}

export interface Responses {
  checklist?: Record<string, boolean>;
  dateTime?: string;
  location?: Location;
  customLocation?: string;
  declinedAt?: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: string;
}

const API_URL = __DEV__ ? 'http://10.0.2.2:3000' : 'https://your-domain.com';

interface StoreState {
  // State
  invitation: Invitation | null;
  invitations: Invitation[];
  currentStep: number;
  responses: Responses;
  notifications: Notification[];
  socket: Socket | null;
  isConnected: boolean;
  pushToken: string | null;
  loading: boolean;
  error: string | null;

  // Checklist items
  checklistItems: ChecklistItem[];

  // Locations
  locations: Location[];

  // Actions
  setInvitation: (invitation: Invitation | null) => void;
  setCurrentStep: (step: number) => void;
  updateResponse: (key: string, value: any) => void;
  updateResponses: (responses: Partial<Responses>) => void;
  toggleChecklistItem: (itemId: string) => void;
  setDateTime: (dateTime: string) => void;
  setLocation: (location: Location) => void;
  setCustomLocation: (address: string) => void;

  // Socket
  connectSocket: (invitationId: string) => void;
  disconnectSocket: () => void;

  // API
  fetchInvitation: (id: string) => Promise<Invitation>;
  updateInvitationStep: (id: string, step: number, responses: Responses) => Promise<void>;
  declineInvitation: (id: string) => Promise<void>;
  fetchLocations: () => Promise<void>;
  registerPushToken: (token: string) => Promise<void>;

  // Notifications
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;

  // Validation
  isChecklistComplete: () => boolean;
  canProceedFromStep1: () => boolean;
  canProceedFromStep2: () => boolean;
  canProceedFromStep3: () => boolean;

  reset: () => void;
}

export interface ChecklistItem {
  id: string;
  text: string;
  required: boolean;
}

const defaultChecklistItems: ChecklistItem[] = [
  { id: '1', text: 'Быть как всегда самой красивой 💖', required: true },
  { id: '2', text: 'Быть самой умной 🧠', required: true },
  { id: '3', text: 'Быть самой обворожительной ✨', required: true },
  { id: '4', text: 'Обязательно быть радостной и готовой вместе провести время 😊', required: true },
  { id: '5', text: 'Принести хорошее настроение ☀️', required: false },
  { id: '6', text: 'Быть открытой для новых впечатлений 🌈', required: false },
  { id: '7', text: 'Согласиться на спонтанные приключения 🎢', required: false },
  { id: '8', text: 'Обещать не уходить до самого рассвета 🌅', required: false },
];

const defaultLocations: Location[] = [
  { id: '1', name: 'Пикник в парке Горького', type: 'park', icon: '🌳', romantic: true, address: 'Парк Горького, Москва' },
  { id: '2', name: 'Ужин на крыше с видом на город', type: 'rooftop', icon: '🌆', romantic: true, address: 'Крыша O2 Lounge, Москва' },
  { id: '3', name: 'Прогулка по набережной закатом', type: 'waterfront', icon: '🌅', romantic: true, address: 'Набережная реки Москвы' },
  { id: '4', name: 'Кино под открытым небом', type: 'cinema', icon: '🎬', romantic: true, address: 'Парк Зарядье, Москва' },
  { id: '5', name: 'Мастер-класс по гончарному делу', type: 'workshop', icon: '🏺', romantic: false, address: 'Студия "Гончар", Москва' },
  { id: '6', name: 'Катание на лодке', type: 'boat', icon: '🚤', romantic: true, address: 'Речной вокзал, Москва' },
  { id: 'custom', name: 'Собственное место', type: 'custom', icon: '✨', romantic: false, address: '', custom: true },
];

export const useInvitationStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Initial state
      invitation: null,
      invitations: [],
      currentStep: 1,
      responses: {},
      notifications: [],
      socket: null,
      isConnected: false,
      pushToken: null,
      loading: false,
      error: null,
      checklistItems: defaultChecklistItems,
      locations: defaultLocations,

      // Actions
      setInvitation: (invitation) => set({
        invitation,
        currentStep: invitation?.currentStep || 1,
        responses: invitation?.responses || {},
      }),

      setCurrentStep: (step) => set((state) => ({
        currentStep: step,
        responses: { ...state.responses, currentStep: step },
      })),

      updateResponse: (key, value) => set((state) => ({
        responses: { ...state.responses, [key]: value },
      })),

      updateResponses: (responses) => set((state) => ({
        responses: { ...state.responses, ...responses },
      })),

      toggleChecklistItem: (itemId) => set((state) => {
        const checked = state.responses.checklist?.[itemId] || false;
        return {
          responses: {
            ...state.responses,
            checklist: {
              ...state.responses.checklist,
              [itemId]: !checked,
            },
          },
        };
      }),

      setDateTime: (dateTime) => set((state) => ({
        responses: { ...state.responses, dateTime },
      })),

      setLocation: (location) => set((state) => ({
        responses: { ...state.responses, location },
      })),

      setCustomLocation: (address) => set((state) => ({
        responses: { ...state.responses, customLocation: address },
      })),

      // Socket connection
      connectSocket: (invitationId) => {
        const { socket } = get();
        if (socket?.connected) return;

        const newSocket = io(API_URL, {
          transports: ['websocket', 'polling'],
          autoConnect: true,
        });

        newSocket.on('connect', () => {
          set({ isConnected: true });
          newSocket.emit('join:invitation', invitationId);
        });

        newSocket.on('disconnect', () => {
          set({ isConnected: false });
        });

        newSocket.on('invitation:updated', (invitation) => {
          set({ invitation, currentStep: invitation.currentStep, responses: invitation.responses });
        });

        newSocket.on('step:changed', (data) => {
          if (data.by !== newSocket.id) {
            set((state) => ({
              currentStep: data.step,
              responses: { ...state.responses, ...data.responses },
            }));
          }
        });

        newSocket.on('checklist:updated', (data) => {
          if (data.by !== newSocket.id) {
            set((state) => ({
              responses: {
                ...state.responses,
                checklist: {
                  ...state.responses.checklist,
                  [data.itemId]: data.checked,
                },
              },
            }));
          }
        });

        newSocket.on('datetime:selected', (data) => {
          set((state) => ({
            responses: { ...state.responses, dateTime: data.dateTime },
          }));
        });

        newSocket.on('location:selected', (data) => {
          set((state) => ({
            responses: { ...state.responses, location: data.location },
          }));
        });

        set({ socket: newSocket });
      },

      disconnectSocket: () => {
        const { socket } = get();
        if (socket) {
          socket.disconnect();
          set({ socket: null, isConnected: false });
        }
      },

      // API calls
      fetchInvitation: async (id) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`${API_URL}/api/invitations/${id}`);
          if (!response.ok) throw new Error('Invitation not found');
          const data = await response.json();
          set({
            invitation: data.invitation,
            currentStep: data.invitation.currentStep,
            responses: data.invitation.responses,
            loading: false,
          });
          return data.invitation;
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to fetch invitation';
          set({ error: message, loading: false });
          throw error;
        }
      },

      updateInvitationStep: async (id, step, responses) => {
        try {
          const response = await fetch(`${API_URL}/api/invitations/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ step, responses }),
          });
          if (!response.ok) throw new Error('Failed to update');
          const data = await response.json();
          set({ invitation: data.invitation, currentStep: data.invitation.currentStep, responses: data.invitation.responses });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to update invitation';
          set({ error: message });
          throw error;
        }
      },

      declineInvitation: async (id) => {
        try {
          const response = await fetch(`${API_URL}/api/invitations/${id}/decline`, {
            method: 'POST',
          });
          if (!response.ok) throw new Error('Failed to decline');
          const data = await response.json();
          set({ invitation: data.invitation, currentStep: 1 });
          return data.invitation;
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to decline invitation';
          set({ error: message });
          throw error;
        }
      },

      fetchInvitations: async () => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`${API_URL}/api/invitations`);
          if (!response.ok) throw new Error('Failed to fetch invitations');
          const data = await response.json();
          set({ invitations: data.invitations, loading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to fetch invitations';
          set({ error: message, loading: false });
        }
      },

      fetchLocations: async () => {
        try {
          const response = await fetch(`${API_URL}/api/locations`);
          if (!response.ok) throw new Error('Failed to fetch locations');
          const data = await response.json();
          set({ locations: data.locations });
        } catch (error) {
          console.error('Error fetching locations:', error);
        }
      },

      registerPushToken: async (token) => {
        try {
          const response = await fetch(`${API_URL}/api/notifications/subscribe`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              endpoint: token,
              keys: { p256dh: '', auth: '' }, // Will be filled by expo-notifications
            }),
          });
          if (!response.ok) throw new Error('Failed to register token');
          set({ pushToken: token });
        } catch (error) {
          console.error('Error registering push token:', error);
        }
      },

      // Notifications
      addNotification: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications].slice(0, 50),
      })),

      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map(n =>
          n.id === id ? { ...n, read: true } : n
        ),
      })),

      // Validation
      isChecklistComplete: () => {
        const { responses, checklistItems } = get();
        const checked = responses.checklist || {};
        return checklistItems.filter(item => item.required).every(item => checked[item.id]);
      },

      canProceedFromStep1: () => true,
      canProceedFromStep2: () => get().isChecklistComplete(),
      canProceedFromStep3: () => {
        const { responses } = get();
        return !!(responses.dateTime && (responses.location || responses.customLocation));
      },

      reset: () => set({
        invitation: null,
        currentStep: 1,
        responses: {},
        error: null,
      }),
    }),
    {
      name: 'romantic-invitation-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        responses: state.responses,
        currentStep: state.currentStep,
        pushToken: state.pushToken,
      }),
    }
  )
);

// Selectors
export const useInvitation = () => useInvitationStore((state) => state.invitation);
export const useCurrentStep = () => useInvitationStore((state) => state.currentStep);
export const useResponses = () => useInvitationStore((state) => state.responses);
export const useChecklistItems = () => useInvitationStore((state) => state.checklistItems);
export const useLocations = () => useInvitationStore((state) => state.locations);
export const useIsConnected = () => useInvitationStore((state) => state.isConnected);
export const useNotifications = () => useInvitationStore((state) => state.notifications);