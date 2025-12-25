import { Role } from '../../common/enums/role.enum';
import { Enrollment } from '../../courses/entities/enrollment.entity';
import { Classroom } from '../../school/entities/classroom.entity';
import { StudentProfile } from './student-profile.entity';
import { TeacherProfile } from './teacher-profile.entity';
export declare class User {
    id: string;
    nationalCode: string;
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    profileImage: string;
    signatureImage: string;
    roles: Role[];
    isActive: boolean;
    lastLogin: Date;
    studentProfile: StudentProfile;
    teacherProfile: TeacherProfile;
    enrollments: Enrollment[];
    classroom: Classroom | null;
    createdAt: Date;
    updatedAt: Date;
}
