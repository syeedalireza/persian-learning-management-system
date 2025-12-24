import { User } from '../../users/entities/user.entity';
import { Course } from './course.entity';
export declare class Enrollment {
    id: string;
    user: User;
    course: Course;
    progress: number;
    enrolledAt: Date;
}
