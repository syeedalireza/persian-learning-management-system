import { IsNotEmpty, IsEnum, IsOptional, IsJSON } from 'class-validator';
import { RequestType } from '../entities/administrative-request.entity';

export class CreateAdministrativeRequestDto {
  @IsNotEmpty()
  @IsEnum(RequestType)
  type: RequestType;

  @IsOptional()
  details?: any; // JSON object
}


