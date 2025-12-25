import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Classroom } from './classroom.entity';
import { Course } from '../../courses/entities/course.entity';
import { Lesson } from '../../courses/entities/lesson.entity';
import { DayOfWeek } from '../../common/enums/day-of-week.enum';
import { AcademicYear } from './academic-year.entity';

@Entity('schedules')
export class Schedule {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { nullable: true })
    teacher: User;

    @ManyToOne(() => Classroom, { nullable: true })
    classroom: Classroom;

    @ManyToOne(() => AcademicYear, { nullable: true })
    academicYear: AcademicYear;

    @ManyToOne(() => Course, { nullable: true })
    course: Course;

    @ManyToOne(() => Lesson, { nullable: true, eager: true })
    lesson: Lesson;

    @Column({ nullable: true })
    subject: string; // If not linked to a specific Course entity

    @Column({
        type: 'enum',
        enum: DayOfWeek,
    })
    dayOfWeek: DayOfWeek;

    @Column({ type: 'time' })
    startTime: string;

    @Column({ type: 'time' })
    endTime: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}


