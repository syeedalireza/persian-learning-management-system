import { IsString, IsEnum, IsOptional, IsNumber, IsBoolean, IsUUID, MinLength } from 'class-validator';
import { LessonType } from '../entities/lesson.entity';

export class CreateLessonDto {
    @IsString()
    @MinLength(3, { message: 'عنوان درس باید حداقل ۳ کاراکتر باشد' })
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsEnum(LessonType, { message: 'نوع درس باید یکی از video، quiz یا article باشد' })
    type: LessonType;

    @IsOptional()
    @IsString()
    contentUrl?: string;

    @IsOptional()
    @IsString()
    textContent?: string;

    @IsOptional()
    @IsNumber()
    durationMinutes?: number;

    @IsOptional()
    @IsBoolean()
    isFreePreview?: boolean;

    @IsOptional()
    @IsUUID()
    sectionId?: string;

    @IsOptional()
    @IsNumber()
    gradeLevelId?: number;

    @IsOptional()
    @IsUUID()
    teacherId?: string;
}

