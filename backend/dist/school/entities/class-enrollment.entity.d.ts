import { Classroom } from './classroom.entity';
import { User } from '../../users/entities/user.entity';
export declare class ClassEnrollment {
    id: string;
    classroom: Classroom;
    classId: string;
    student: User;
    studentId: string;
    enrolledAt: Date;
}
