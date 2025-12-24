import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Enrollment } from './entities/enrollment.entity';
import { User } from '../users/entities/user.entity';
export declare class CoursesService {
    private coursesRepository;
    private enrollmentRepository;
    constructor(coursesRepository: Repository<Course>, enrollmentRepository: Repository<Enrollment>);
    create(createCourseDto: Partial<Course>, instructor: User): Promise<Course>;
    findAll(): Promise<Course[]>;
    findAllByInstructor(instructor: User): Promise<Course[]>;
    findOne(id: string): Promise<Course | null>;
    update(id: string, updateCourseDto: Partial<Course>): Promise<Course | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
    enroll(user: User, courseId: string): Promise<Enrollment>;
    findMyCourses(user: User): Promise<Enrollment[]>;
    getInstructorStats(instructor: User): Promise<{
        totalCourses: number;
        totalStudents: number;
        totalEarnings: number;
        courseRating: number;
    }>;
    getProgress(user: User, courseId: string): Promise<Enrollment | null>;
}
