import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Assignment } from './assignment.entity';
import { User } from '../../users/entities/user.entity';

@Entity('submissions')
export class Submission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Assignment, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'assignmentId' })
    assignment: Assignment;

    @Column()
    assignmentId: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'studentId' })
    student: User;

    @Column()
    studentId: string;

    @Column({ nullable: true })
    filePath: string;

    @CreateDateColumn()
    sentAt: Date;

    @Column({
        type: 'enum',
        enum: ['SUBMITTED', 'SEEN', 'GRADED', 'NEEDS_REVISION'],
        default: 'SUBMITTED'
    })
    status: string;

    @Column({ type: 'text', nullable: true })
    feedback: string;

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    score: number;
}

