import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Classroom } from './classroom.entity';
import { Course } from '../../courses/entities/course.entity';
import { AcademicYear } from './academic-year.entity';

@Entity('student_grades')
export class StudentGrade {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { nullable: false })
    student: User;

    @ManyToOne(() => User, { nullable: false })
    teacher: User;

    @ManyToOne(() => Classroom, { nullable: false })
    classroom: Classroom;

    @ManyToOne(() => AcademicYear, { nullable: false })
    academicYear: AcademicYear;

    @ManyToOne(() => Course, { nullable: true })
    course: Course;

    @Column()
    title: string;

    @Column({ type: 'float' })
    score: number;

    @Column({ type: 'float' })
    maxScore: number;

    @Column({ type: 'date' })
    date: Date;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({
        type: 'enum',
        enum: ['NONE', 'PENDING', 'RESOLVED', 'REJECTED'],
        default: 'NONE'
    })
    appealStatus: string;

    @Column({ type: 'text', nullable: true })
    appealComment: string;

    @CreateDateColumn()
    createdAt: Date;
}


