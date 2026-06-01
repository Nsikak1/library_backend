import { PartialType } from '@nestjs/mapped-types';
import { CreateImageAnalysisDto } from './create-image-analysis.dto';

export class UpdateImageAnalysisDto extends PartialType(CreateImageAnalysisDto) {}
