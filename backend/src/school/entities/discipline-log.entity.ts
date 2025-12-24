import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum DisciplineType {
    ABSENCE = 'absence',
    DELAY = 'delay',
    BEHAVIORAL = 'behavioral',
    OTHER = 'other',
}

@Entity('discipline_logs')
export class DisciplineLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'studentId' })
    student: User;

    @Column()
    studentId: string;

    @Column({ type: 'date' })
    date: Date;

    @Column({
        type: 'enum',
        enum: DisciplineType,
    })
    type: DisciplineType;

    @Column({ default: false })
    isAuthorized: boolean;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ type: 'decimal', precision: 4, scale: 2, default: 0 })
    scoreDeduction: number;

    @CreateDateColumn()
    createdAt: Date;
}

