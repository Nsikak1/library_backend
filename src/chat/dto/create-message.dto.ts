// chat/dto/create-message.dto.ts
import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  message: string;

  @IsString()
  @IsNotEmpty()
  room: string;
}
