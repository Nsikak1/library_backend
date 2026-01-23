import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { LivekitService } from './livekit.service';
import { CreateLivekitDto } from './dto/create-livekit.dto';
import { UpdateLivekitDto } from './dto/update-livekit.dto';

@Controller('livekit')
export class LivekitController {
  constructor(private readonly livekitService: LivekitService) {}

  @Get('token')
  async getToken(@Query('room') room: string, @Query('userId') userId: string) {
    const res = await this.livekitService.createToken({ userId, room });
    return { token: res };
  }
}
