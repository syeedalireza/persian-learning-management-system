import { Classroom } from '../../school/entities/classroom.entity';
import { Subject } from './subject.entity';
import { User } from '../../users/entities/user.entity';
import { WeeklySchedule } from './weekly-schedule.entity';
export declare class CourseOffering {
    id: string;
    classroom: Classroom;
    classId: string;
    subject: Subject;
    subjectId: string;
    teacher: User;
    teacherId: string;
    weeklySchedules: WeeklySchedule[];
}
