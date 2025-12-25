import { IsString, IsOptional, IsUUID, MinLength, IsNumber } from 'class-validator';

export class CreateLessonDto {
    @IsString()
    @MinLength(3, { message: 'عنوان درس باید حداقل ۳ کاراکتر باشد' })
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsNumber()
    gradeLevelId?: number;

    @IsOptional()
    @IsUUID()
    teacherId?: string;

    @IsOptional()
    @IsUUID()
    classroomId?: string;
}

