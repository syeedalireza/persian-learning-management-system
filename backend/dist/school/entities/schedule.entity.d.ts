import { User } from '../../users/entities/user.entity';
import { Classroom } from './classroom.entity';
import { Course } from '../../courses/entities/course.entity';
import { DayOfWeek } from '../../common/enums/day-of-week.enum';
import { AcademicYear } from './academic-year.entity';
export declare class Schedule {
    id: string;
    teacher: User;
    classroom: Classroom;
    academicYear: AcademicYear;
    course: Course;
    subject: string;
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
    createdAt: Date;
    updatedAt: Date;
}
