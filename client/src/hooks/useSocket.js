import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const IS_PRODUCTION = import.meta.env.MODE === 'production';

export const useSocket = () => {
  const socketRef = useRef(null);
  const { user, token } = useSelector((state) => state.auth);
  const pollingIntervalRef = useRef(null);

  useEffect(() => {
    if (!token || !user) return;

    // Try to connect via Socket.io, but with fallback for serverless environments
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionDelay: 1000,
      reconnection: true,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socketRef.current.emit('join', user._id);

    socketRef.current.on('notification', (notification) => {
      toast(notification.title, { icon: '🔔' });
    });

    socketRef.current.on('orderUpdate', (order) => {
      toast.success(`Order status: ${order.status.replace(/_/g, ' ')}`);
    });

    // Fallback: If Socket.io fails after retries (common in serverless), use polling
    socketRef.current.on('connect_error', () => {
      console.warn('Socket.io connection failed, falling back to polling');
      startPolling();
    });

    return () => {
      socketRef.current?.disconnect();
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [token, user]);

  const startPolling = () => {
    if (pollingIntervalRef.current) return;
    
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(`${SOCKET_URL}/api/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.notifications?.length > 0) {
          data.notifications.forEach((notif) => {
            toast(notif.title, { icon: '🔔' });
          });
        }
      } catch (error) {
        console.error('Polling failed:', error);
      }
    }, 5000); // Poll every 5 seconds
  };

  return socketRef.current;
};
