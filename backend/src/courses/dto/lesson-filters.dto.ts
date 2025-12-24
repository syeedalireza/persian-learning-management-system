import { IsOptional, IsEnum, IsBoolean, IsNumber, IsUUID, IsString } from 'class-validator';
import { LessonType } from '../entities/lesson.entity';
import { Type } from 'class-transformer';

export class LessonFiltersDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsEnum(LessonType)
    type?: LessonType;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    gradeLevelId?: number;

    @IsOptional()
    @IsUUID()
    teacherId?: string;

    @IsOptional()
    @Type(() => Boolean)
    @IsBoolean()
    isFreePreview?: boolean;

    @IsOptional()
    @IsString()
    sortBy?: string;

    @IsOptional()
    @IsString()
    sortOrder?: 'ASC' | 'DESC';
}

