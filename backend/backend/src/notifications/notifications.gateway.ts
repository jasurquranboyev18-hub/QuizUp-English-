import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { Logger } from '@nestjs/common';

export interface NotificationPayload {
  type: 'LEVEL_UP' | 'NEW_BADGE' | 'STREAK_REMINDER' | 'DAILY_READY' | 'LEADERBOARD_UPDATE' | 'QUIZ_COMPLETE';
  title: string;
  message: string;
  data?: Record<string, any>;
  createdAt: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/ws',
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);
  // Map: userId → Set of socketIds
  private userSockets = new Map<string, Set<string>>();

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        (client.handshake.auth?.token as string) ||
        (client.handshake.headers?.authorization as string)?.replace('Bearer ', '');

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || 'quizup-jwt-secret-change-in-production',
      });

      client.data.userId = payload.id;
      client.data.userName = payload.name;

      // Track user socket
      if (!this.userSockets.has(payload.id)) {
        this.userSockets.set(payload.id, new Set());
      }
      this.userSockets.get(payload.id)!.add(client.id);

      // Join user's personal room
      client.join(`user:${payload.id}`);
      client.join('global');

      this.logger.log(`Connected: ${payload.name} (${client.id})`);

      // Send welcome
      client.emit('connected', {
        message: `Welcome, ${payload.name}!`,
        onlineCount: this.getTotalConnected(),
      });

      // Broadcast online count update
      this.server.to('global').emit('online_count', { count: this.getTotalConnected() });

    } catch (e) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    if (userId) {
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) this.userSockets.delete(userId);
      }
    }
    this.logger.log(`Disconnected: ${client.id}`);
    this.server.to('global').emit('online_count', { count: this.getTotalConnected() });
  }

  // ── Subscribe to live leaderboard ─────────────────────────────────────────
  @SubscribeMessage('subscribe_leaderboard')
  handleSubscribeLeaderboard(@ConnectedSocket() client: Socket) {
    client.join('leaderboard');
    return { subscribed: true };
  }

  @SubscribeMessage('unsubscribe_leaderboard')
  handleUnsubscribeLeaderboard(@ConnectedSocket() client: Socket) {
    client.leave('leaderboard');
    return { unsubscribed: true };
  }

  // ── Ping / Pong ────────────────────────────────────────────────────────────
  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket) {
    return { pong: true, timestamp: Date.now() };
  }

  // ── Send to specific user ──────────────────────────────────────────────────
  sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  // ── Send notification to user ──────────────────────────────────────────────
  notifyUser(userId: string, notification: NotificationPayload) {
    this.sendToUser(userId, 'notification', notification);
  }

  // ── Broadcast leaderboard update ───────────────────────────────────────────
  broadcastLeaderboardUpdate(entry: { userId: string; name: string; score: number; rank: number }) {
    this.server.to('leaderboard').emit('leaderboard_update', {
      ...entry,
      updatedAt: new Date().toISOString(),
    });
  }

  // ── Broadcast global event ─────────────────────────────────────────────────
  broadcastGlobal(event: string, data: any) {
    this.server.to('global').emit(event, data);
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  private getTotalConnected(): number {
    let total = 0;
    this.userSockets.forEach((sockets) => { total += sockets.size; });
    return total;
  }

  isUserOnline(userId: string): boolean {
    return (this.userSockets.get(userId)?.size ?? 0) > 0;
  }
}
