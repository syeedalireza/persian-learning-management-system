import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Classroom } from './classroom.entity';
import { AcademicYear } from './academic-year.entity';
import { CourseOffering } from '../../courses/entities/course-offering.entity';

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

    @ManyToOne(() => CourseOffering, { nullable: false })
    @JoinColumn({ name: 'courseOfferingId' })
    courseOffering: CourseOffering;

    @Column()
    courseOfferingId: string;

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


