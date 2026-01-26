import { io, Socket } from 'socket.io-client';

/**
 * WebSocket Client
 * 
 * Manages WebSocket connection for real-time features.
 * Handles notifications, chat, and live updates.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */

let socket: Socket | null = null;

export const initializeSocket = (userId: string) => {
  if (socket) {
    return socket;
  }

  const url = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

  socket = io(`${url}/notifications`, {
    query: { userId },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('✅ WebSocket connected');
    socket?.emit('subscribe', { userId });
  });

  socket.on('disconnect', () => {
    console.log('❌ WebSocket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export const subscribeToNotifications = (callback: (notification: any) => void) => {
  if (!socket) {
    console.warn('Socket not initialized');
    return;
  }

  socket.on('notification', callback);
  
  return () => {
    socket?.off('notification', callback);
  };
};

export const subscribeToBroadcast = (callback: (message: any) => void) => {
  if (!socket) {
    console.warn('Socket not initialized');
    return;
  }

  socket.on('broadcast', callback);
  
  return () => {
    socket?.off('broadcast', callback);
  };
};
