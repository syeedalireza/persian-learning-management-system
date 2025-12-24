import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CourseOffering } from './course-offering.entity';
import { User } from '../../users/entities/user.entity';

export enum GradeType {
    CONTINUOUS_FIRST = 'continuous_first',
    FINAL_FIRST = 'final_first',
    CONTINUOUS_SECOND = 'continuous_second',
    FINAL_SECOND = 'final_second',
}

@Entity('gradebook')
export class Gradebook {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => CourseOffering, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'courseOfferingId' })
    courseOffering: CourseOffering;

    @Column()
    courseOfferingId: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'studentId' })
    student: User;

    @Column()
    studentId: string;

    @Column({
        type: 'enum',
        enum: GradeType,
    })
    type: GradeType;

    @Column({ type: 'decimal', precision: 4, scale: 2 })
    score: number; // 0-20
}

