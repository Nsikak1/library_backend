import {
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: 'signal',
  cors: {
    origin: 'http://localhost:5173',
        // origin: (origin, callback) => callback(null, true), // Allow any origin dynamically

    credentials: true,
  },
})
export class SignalingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    console.log(`The Client id is: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`This Client has connected and has id: ${client.id}`);
  }

  @SubscribeMessage('send-msg')
  async handleMessage(
    @MessageBody() data: string,
    @ConnectedSocket() client: Socket,
  ) {
    console.log(`The message sent from ${client} is: ${data}`);
  }
}
