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
import { Logger, UseGuards } from '@nestjs/common';

/**
 * Notifications WebSocket Gateway
 * 
 * Handles real-time notifications for users.
 * Broadcasts system notifications, alerts, and updates.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);
  private connectedUsers = new Map<string, string>(); // socketId -> userId

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    
    // Get user ID from handshake query
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.connectedUsers.set(client.id, userId);
      this.logger.log(`User ${userId} connected`);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    this.connectedUsers.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id} (User: ${userId})`);
  }

  /**
   * Subscribe to notifications
   */
  @SubscribeMessage('subscribe')
  handleSubscribe(@ConnectedSocket() client: Socket, @MessageBody() data: { userId: string }) {
    const { userId } = data;
    client.join(`user-${userId}`);
    this.connectedUsers.set(client.id, userId);
    this.logger.log(`User ${userId} subscribed to notifications`);
    
    return { event: 'subscribed', data: { userId } };
  }

  /**
   * Unsubscribe from notifications
   */
  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(@ConnectedSocket() client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    if (userId) {
      client.leave(`user-${userId}`);
      this.logger.log(`User ${userId} unsubscribed from notifications`);
    }
  }

  /**
   * Send notification to specific user
   */
  sendToUser(userId: string, notification: any) {
    this.server.to(`user-${userId}`).emit('notification', notification);
    this.logger.log(`Notification sent to user ${userId}`);
  }

  /**
   * Broadcast to all connected users
   */
  broadcastToAll(notification: any) {
    this.server.emit('broadcast', notification);
    this.logger.log('Notification broadcast to all users');
  }

  /**
   * Send to users with specific role
   */
  sendToRole(role: string, notification: any) {
    this.server.to(`role-${role}`).emit('notification', notification);
    this.logger.log(`Notification sent to role: ${role}`);
  }
}
