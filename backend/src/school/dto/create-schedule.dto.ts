import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, Matches } from 'class-validator';
import { DayOfWeek } from '../../common/enums/day-of-week.enum';

export class CreateScheduleDto {
    @IsUUID()
    @IsNotEmpty()
    classroomId: string;

    @IsUUID()
    @IsOptional()
    courseId?: string;

    @IsString()
    @IsOptional()
    subject?: string;

    @IsEnum(DayOfWeek)
    @IsNotEmpty()
    dayOfWeek: DayOfWeek;

    @IsString()
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'startTime must be in HH:MM format' })
    @IsNotEmpty()
    startTime: string;

    @IsString()
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'endTime must be in HH:MM format' })
    @IsNotEmpty()
    endTime: string;
}


