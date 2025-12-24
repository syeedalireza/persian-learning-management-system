import { Assignment } from './assignment.entity';
import { User } from '../../users/entities/user.entity';
export declare class Submission {
    id: string;
    assignment: Assignment;
    assignmentId: string;
    student: User;
    studentId: string;
    filePath: string;
    sentAt: Date;
    status: string;
    feedback: string;
    score: number;
}
