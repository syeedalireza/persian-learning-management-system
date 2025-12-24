import { CourseOffering } from './course-offering.entity';
import { DayOfWeek } from '../../common/enums/day-of-week.enum';
export declare class WeeklySchedule {
    id: string;
    courseOffering: CourseOffering;
    courseOfferingId: string;
    dayOfWeek: DayOfWeek;
    timeSlot: string;
}
