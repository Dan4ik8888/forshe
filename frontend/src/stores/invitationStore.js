import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');

export const useInvitationStore = create(
  persist(
    (set, get) => ({
      // State
      invitation: null,
      currentStep: 1,
      responses: {},
      socket: null,
      isConnected: false,
      loading: false,
      error: null,

      // Checklist items
      checklistItems: [
        { id: '1', text: 'Быть как всегда самой красивой 💖', required: true },
        { id: '2', text: 'Быть самой умной 🧠', required: true },
        { id: '3', text: 'Быть самой обворожительной ✨', required: true },
        { id: '4', text: 'Обязательно быть радостной и готовой вместе провести время 😊', required: true },
        { id: '5', text: 'Принести хорошее настроение ☀️', required: false },
        { id: '6', text: 'Быть открытой для новых впечатлений 🌈', required: false },
        { id: '7', text: 'Согласиться на спонтанные приключения 🎢', required: false },
        { id: '8', text: 'Обещать не уходить до самого рассвета 🌅', required: false },
      ],

      // Predefined locations
      locations: [
        { id: '1', name: 'Пикник в парке Горького', type: 'park', icon: '🌳', romantic: true, address: 'Парк Горького, Москва' },
        { id: '2', name: 'Ужин на крыше с видом на город', type: 'rooftop', icon: '🌆', romantic: true, address: 'Крыша O2 Lounge, Москва' },
        { id: '3', name: 'Прогулка по набережной закатом', type: 'waterfront', icon: '🌅', romantic: true, address: 'Набережная реки Москвы' },
        { id: '4', name: 'Кино под открытым небом', type: 'cinema', icon: '🎬', romantic: true, address: 'Парк Зарядье, Москва' },
        { id: '5', name: 'Мастер-класс по гончарному делу', type: 'workshop', icon: '🏺', romantic: false, address: 'Студия "Гончар", Москва' },
        { id: '6', name: 'Катание на лодке', type: 'boat', icon: '🚤', romantic: true, address: 'Речной вокзал, Москва' },
        { id: 'custom', name: 'Собственное место', type: 'custom', icon: '✨', romantic: false, address: '' },
      ],

      // Actions
      setInvitation: (invitation) => set({ invitation, currentStep: invitation?.currentStep || 1, responses: invitation?.responses || {} }),

      setCurrentStep: (step) => set((state) => ({
        currentStep: step,
        responses: { ...state.responses, currentStep: step }
      })),

      updateResponse: (key, value) => set((state) => ({
        responses: { ...state.responses, [key]: value }
      })),

      updateResponses: (responses) => set((state) => ({
        responses: { ...state.responses, ...responses }
      })),

      toggleChecklistItem: (itemId) => set((state) => {
        const checked = state.responses.checklist?.[itemId] || false;
        return {
          responses: {
            ...state.responses,
            checklist: {
              ...state.responses.checklist,
              [itemId]: !checked
            }
          }
        };
      }),

      setDateTime: (dateTime) => set((state) => ({
        responses: { ...state.responses, dateTime }
      })),

      setLocation: (location) => set((state) => ({
        responses: { ...state.responses, location }
      })),

      setCustomLocation: (address) => set((state) => ({
        responses: { ...state.responses, customLocation: address }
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
              responses: { ...state.responses, ...data.responses }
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
                  [data.itemId]: data.checked
                }
              }
            }));
          }
        });

        newSocket.on('datetime:selected', (data) => {
          set((state) => ({
            responses: { ...state.responses, dateTime: data.dateTime }
          }));
        });

        newSocket.on('location:selected', (data) => {
          set((state) => ({
            responses: { ...state.responses, location: data.location }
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
          set({ invitation: data.invitation, currentStep: data.invitation.currentStep, responses: data.invitation.responses, loading: false });
          return data.invitation;
        } catch (error) {
          set({ error: error.message, loading: false });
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
          return data.invitation;
        } catch (error) {
          set({ error: error.message });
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
          set({ error: error.message });
          throw error;
        }
      },

      fetchLocations: async () => {
        try {
          const response = await fetch(`${API_URL}/api/locations`);
          if (!response.ok) throw new Error('Failed to fetch locations');
          const data = await response.json();
          set({ locations: data.locations });
          return data.locations;
        } catch (error) {
          set({ error: error.message });
          return get().locations;
        }
      },

      // Validation
      isChecklistComplete: () => {
        const { responses, checklistItems } = get();
        const checked = responses.checklist || {};
        return checklistItems.filter(item => item.required).every(item => checked[item.id]);
      },

      canProceedFromStep1: () => true, // Always can proceed from step 1 (accept clicked)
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
      partialize: (state) => ({
        responses: state.responses,
        currentStep: state.currentStep,
      }),
    }
  )
);

// Selectors for performance
export const useInvitation = () => useInvitationStore((state) => state.invitation);
export const useCurrentStep = () => useInvitationStore((state) => state.currentStep);
export const useResponses = () => useInvitationStore((state) => state.responses);
export const useChecklistItems = () => useInvitationStore((state) => state.checklistItems);
export const useLocations = () => useInvitationStore((state) => state.locations);
export const useIsConnected = () => useInvitationStore((state) => state.isConnected);