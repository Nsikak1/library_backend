import { PartialType } from '@nestjs/mapped-types';
import { CreateIsbnDto } from './create-isbn.dto';

export class UpdateIsbnDto extends PartialType(CreateIsbnDto) {}
