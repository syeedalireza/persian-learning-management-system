import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Enrollment } from './entities/enrollment.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class CoursesService {
    constructor(
        @InjectRepository(Course)
        private coursesRepository: Repository<Course>,
        @InjectRepository(Enrollment)
        private enrollmentRepository: Repository<Enrollment>,
    ) { }

    create(createCourseDto: Partial<Course>, instructor: User) {
        const course = this.coursesRepository.create({
            ...createCourseDto,
            instructor,
        });
        return this.coursesRepository.save(course);
    }

    findAll() {
        return this.coursesRepository.find({
            relations: ['instructor', 'category'],
        });
    }

    findAllByInstructor(instructor: User) {
        return this.coursesRepository.find({
            where: { instructor: { id: instructor.id } },
            relations: ['category'],
        });
    }

    findOne(id: string) {
        return this.coursesRepository.findOne({
            where: { id },
            relations: ['instructor', 'category', 'sections', 'sections.lessons'],
        });
    }

    async update(id: string, updateCourseDto: Partial<Course>) {
        await this.coursesRepository.update(id, updateCourseDto);
        return this.findOne(id);
    }

    remove(id: string) {
        return this.coursesRepository.delete(id);
    }

    async enroll(user: User, courseId: string) {
        const course = await this.findOne(courseId);
        if (!course) {
            throw new Error('Course not found');
        }

        const existingEnrollment = await this.enrollmentRepository.findOne({
            where: {
                user: { id: user.id },
                course: { id: courseId },
            },
        });

        if (existingEnrollment) {
            return existingEnrollment;
        }

        const enrollment = this.enrollmentRepository.create({
            user,
            course,
        });

        return this.enrollmentRepository.save(enrollment);
    }

    async findMyCourses(user: User) {
        return this.enrollmentRepository.find({
            where: { user: { id: user.id } },
            relations: ['course', 'course.instructor', 'course.category'],
            order: { enrolledAt: 'DESC' },
        });
    }

    async getInstructorStats(instructor: User) {
        const courses = await this.coursesRepository.find({
            where: { instructor: { id: instructor.id } },
            relations: ['enrollments'],
        });

        const totalCourses = courses.length;
        
        let totalStudents = 0;
        let totalEarnings = 0;

        courses.forEach(course => {
            const enrollmentCount = course.enrollments.length;
            totalStudents += enrollmentCount;
            // Simple earnings calculation (assuming all enrollments paid full price)
            totalEarnings += enrollmentCount * Number(course.price);
        });

        return {
            totalCourses,
            totalStudents,
            totalEarnings,
            courseRating: 4.8, // Placeholder until Rating entity is implemented
        };
    }

    async getProgress(user: User, courseId: string) {
        return this.enrollmentRepository.findOne({
            where: {
                user: { id: user.id },
                course: { id: courseId },
            },
        });
    }
}
