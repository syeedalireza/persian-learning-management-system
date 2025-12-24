import { DayOfWeek } from '../../common/enums/day-of-week.enum';
export declare class CreateScheduleDto {
    classroomId: string;
    courseId?: string;
    subject?: string;
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
}
