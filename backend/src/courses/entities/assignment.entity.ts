import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { CourseOffering } from './course-offering.entity';

@Entity('assignments')
export class Assignment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => CourseOffering, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'courseOfferingId' })
    courseOffering: CourseOffering;

    @Column()
    courseOfferingId: string;

    @Column()
    title: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ nullable: true })
    attachment: string; // File path or URL

    @Column({ type: 'timestamp' })
    dueDate: Date;

    @Column({ type: 'decimal', precision: 5, scale: 2 })
    maxScore: number;

    @CreateDateColumn()
    createdAt: Date;
}

