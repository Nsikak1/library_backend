// chat/chat.service.ts
import { Injectable } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class ChatService {
  // In a real app, inject your Database Repository here
  // eslint-disable-next-line @typescript-eslint/require-await
  async saveMessage(data: CreateMessageDto, clientId: string) {
    // Perform DB operations or business logic here
    return {
      userId: clientId,
      text: data.message,
      timestamp: new Date().toISOString(),
    };
  }
}
