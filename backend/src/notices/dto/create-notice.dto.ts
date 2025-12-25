import { IsString, IsEnum, IsOptional, IsBoolean, IsNumber, IsDateString, IsArray } from 'class-validator';
import { NoticeType } from '../entities/notice.entity';
import { Role } from '../../common/enums/role.enum';

export class CreateNoticeDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsEnum(NoticeType)
  type: NoticeType;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  isVisible?: boolean;

  @IsNumber()
  @IsOptional()
  priority?: number;

  @IsDateString()
  @IsOptional()
  startDate?: Date;

  @IsDateString()
  @IsOptional()
  endDate?: Date;

  @IsArray()
  @IsOptional()
  @IsEnum(Role, { each: true })
  targetRoles?: Role[];
}
