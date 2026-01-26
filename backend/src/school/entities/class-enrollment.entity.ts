import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, Unique } from 'typeorm';
import { Classroom } from './classroom.entity';
import { User } from '../../users/entities/user.entity';

@Entity('class_enrollments')
@Unique(['classroom', 'student']) // Prevent duplicate enrollments
export class ClassEnrollment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Classroom, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'classroomId' })
    classroom: Classroom;

    @Column()
    classroomId: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'studentId' })
    student: User;

    @Column()
    studentId: string;

    @CreateDateColumn()
    enrolledAt: Date;
}

