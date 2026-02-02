// chat/chat.gateway.ts
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { UsePipes, ValidationPipe, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { CreateMessageDto } from './dto/create-message.dto';

@WebSocketGateway({
  cors: {
    // origin: 'http://localhost:5173', // Replace with your frontend URL
    origin: (origin, callback) => callback(null, true), // Allow any origin dynamically
    // methods: ['GET', 'POST'],
    credentials: true,
  },
  namespace: 'chat', // Using namespaces isolates logic
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(ChatGateway.name);

  constructor(private readonly chatService: ChatService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    // console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @UsePipes(new ValidationPipe())
  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody() data: CreateMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    // 1. Logic handled by Service
    const message = await this.chatService.saveMessage(data, client.id);

    // 2. Broadcast to specific room
    this.server.to(data.room).emit('new_message', message);

    return { status: 'ok' }; // Acknowledgment to sender
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @MessageBody('room') room: string,
    @ConnectedSocket() client: Socket,
  ) {
    await client.join(room);
    this.logger.log(`User ${client.id} joined room ${room}`);
  }
}
