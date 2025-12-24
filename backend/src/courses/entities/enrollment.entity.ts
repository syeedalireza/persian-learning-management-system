import { Entity, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, Column, Unique } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Course } from './course.entity';

@Entity('enrollments')
@Unique(['user', 'course']) // Prevent duplicate enrollments
export class Enrollment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, (user) => user.enrollments, { onDelete: 'CASCADE' })
    user: User;

    @ManyToOne(() => Course, (course) => course.enrollments, { onDelete: 'CASCADE' })
    course: Course;

    @Column({ default: 0 })
    progress: number; // Percentage 0-100

    @CreateDateColumn()
    enrolledAt: Date;
}

