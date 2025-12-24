import { CoursesService } from './courses.service';
import { Course } from './entities/course.entity';
export declare class CoursesController {
    private readonly coursesService;
    constructor(coursesService: CoursesService);
    create(req: any, createCourseDto: Partial<Course>): Promise<Course>;
    findAll(): Promise<Course[]>;
    getInstructorStats(req: any): Promise<{
        totalCourses: number;
        totalStudents: number;
        totalEarnings: number;
        courseRating: number;
    }>;
    findMyCourses(req: any): Promise<import("./entities/enrollment.entity").Enrollment[] | Course[]>;
    enroll(req: any, id: string): Promise<import("./entities/enrollment.entity").Enrollment>;
    getProgress(req: any, id: string): Promise<import("./entities/enrollment.entity").Enrollment | null>;
    findOne(id: string): Promise<Course | null>;
    update(id: string, updateCourseDto: Partial<Course>): Promise<Course | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
