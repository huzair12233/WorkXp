import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import type { ClientMessage } from '@workxp/shared';

let io: Server;

export function initSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket: Socket) => {
    console.info(`Socket connected: ${socket.id}`);

    socket.on('join:room', (roomId: string) => {
      socket.join(roomId);
    });

    socket.on('leave:room', (roomId: string) => {
      socket.leave(roomId);
    });

    socket.on('message', (msg: ClientMessage) => {
      if (msg.roomId) {
        socket.to(msg.roomId).emit('message', { ...msg, senderId: socket.id });
      }
    });

    socket.on('disconnect', () => {
      console.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) throw new Error('Socket.io not initialised');
  return io;
}
