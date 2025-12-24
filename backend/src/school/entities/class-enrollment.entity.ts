import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Classroom } from './classroom.entity';
import { User } from '../../users/entities/user.entity';

@Entity('class_enrollments')
export class ClassEnrollment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Classroom, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'classId' })
    classroom: Classroom;

    @Column()
    classId: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'studentId' })
    student: User;

    @Column()
    studentId: string;

    @CreateDateColumn()
    enrolledAt: Date;
}

