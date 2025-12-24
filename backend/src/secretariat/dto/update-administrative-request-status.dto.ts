import { IsNotEmpty, IsEnum } from 'class-validator';
import { RequestStatus } from '../entities/administrative-request.entity';

export class UpdateAdministrativeRequestStatusDto {
  @IsNotEmpty()
  @IsEnum(RequestStatus)
  status: RequestStatus;
}


