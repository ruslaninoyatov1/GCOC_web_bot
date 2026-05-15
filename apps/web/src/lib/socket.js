import { io } from 'socket.io-client';
const SOCKET_BASE = import.meta.env.VITE_SOCKET_URL ?? '/realtime';
export const socket = io(SOCKET_BASE, {
    autoConnect: false,
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    auth: {},
});
