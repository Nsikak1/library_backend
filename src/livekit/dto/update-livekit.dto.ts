import { PartialType } from '@nestjs/mapped-types';
import { CreateLivekitDto } from './create-livekit.dto';

export class UpdateLivekitDto extends PartialType(CreateLivekitDto) {}
