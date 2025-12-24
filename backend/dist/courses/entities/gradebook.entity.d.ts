import { CourseOffering } from './course-offering.entity';
import { User } from '../../users/entities/user.entity';
export declare enum GradeType {
    CONTINUOUS_FIRST = "continuous_first",
    FINAL_FIRST = "final_first",
    CONTINUOUS_SECOND = "continuous_second",
    FINAL_SECOND = "final_second"
}
export declare class Gradebook {
    id: string;
    courseOffering: CourseOffering;
    courseOfferingId: string;
    student: User;
    studentId: string;
    type: GradeType;
    score: number;
}
