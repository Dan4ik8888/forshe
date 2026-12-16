import { getInvitationById } from '../db/database.js';
import { publicInvitation } from '../services/ownerCredentials.js';

const invitationRooms = new Map();

export function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join invitation room
    socket.on('join:invitation', async (invitationId) => {
      try {
        const invitation = await getInvitationById(invitationId);
        if (!invitation) {
          socket.emit('error', { message: 'Invitation not found' });
          return;
        }

        socket.join(`invitation:${invitationId}`);
        invitationRooms.set(socket.id, invitationId);

        // Notify others in room
        socket.to(`invitation:${invitationId}`).emit('user:joined', {
          socketId: socket.id,
          invitationId
        });

        socket.emit('joined:invitation', { invitationId, invitation: publicInvitation(invitation) });
        console.log(`👤 ${socket.id} joined invitation ${invitationId}`);
      } catch (error) {
        console.error('Error joining invitation:', error);
        socket.emit('error', { message: 'Failed to join invitation' });
      }
    });

    // Handle step changes
    socket.on('step:change', async (data) => {
      const { invitationId, step, responses } = data;
      socket.to(`invitation:${invitationId}`).emit('step:changed', {
        step,
        responses,
        by: socket.id
      });
    });

    // Handle decline button hover (for runaway effect sync)
    socket.on('decline:hover', (data) => {
      const { invitationId, position } = data;
      socket.to(`invitation:${invitationId}`).emit('decline:moved', position);
    });

    // Handle checklist updates
    socket.on('checklist:update', (data) => {
      const { invitationId, itemId, checked } = data;
      socket.to(`invitation:${invitationId}`).emit('checklist:updated', {
        itemId,
        checked,
        by: socket.id
      });
    });

    // Handle date/time selection
    socket.on('datetime:select', (data) => {
      const { invitationId, dateTime } = data;
      socket.to(`invitation:${invitationId}`).emit('datetime:selected', { dateTime });
    });

    // Handle location selection
    socket.on('location:select', (data) => {
      const { invitationId, location } = data;
      socket.to(`invitation:${invitationId}`).emit('location:selected', { location });
    });

    // Typing indicators
    socket.on('typing:start', (data) => {
      const { invitationId } = data;
      socket.to(`invitation:${invitationId}`).emit('user:typing', { socketId: socket.id });
    });

    socket.on('typing:stop', (data) => {
      const { invitationId } = data;
      socket.to(`invitation:${invitationId}`).emit('user:stoppedTyping', { socketId: socket.id });
    });

    // Heartbeat
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: Date.now() });
    });

    // Disconnect
    socket.on('disconnect', () => {
      const invitationId = invitationRooms.get(socket.id);
      if (invitationId) {
        socket.to(`invitation:${invitationId}`).emit('user:left', {
          socketId: socket.id
        });
        invitationRooms.delete(socket.id);
      }
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });

    // Error handling
    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });

  // Periodic cleanup
  setInterval(() => {
    const activeConnections = io.engine.clientsCount;
    console.log(`💓 Active connections: ${activeConnections}`);
  }, 60000);
}