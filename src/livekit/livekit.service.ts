import { Injectable } from '@nestjs/common';
import { CreateLivekitDto } from './dto/create-livekit.dto';
// import { UpdateLivekitDto } from './dto/update-livekit.dto';
import { ConfigService } from '@nestjs/config';
import { AccessToken } from 'livekit-server-sdk';

@Injectable()
export class LivekitService {
  constructor(private config: ConfigService) {}

  createToken(data: CreateLivekitDto) {
    const token = new AccessToken(
      this.config.get('LIVEKIT_API_KEY'),
      this.config.get('LIVEKIT_API_SECRET'),
      { identity: data.userId },
    );
    token.addGrant({
      roomJoin: true,
      room: data.room,
      canPublish: true,
      canSubscribe: true,
    });
    console.log('userId: ', data.userId, '\n', 'Room: ', data.room);
    return token.toJwt();
  }
}
