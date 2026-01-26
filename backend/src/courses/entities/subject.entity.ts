import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { GradeLevel } from '../../school/entities/grade-level.entity';

@Entity('subjects')
export class Subject {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string; // e.g. Physics 1

    @Column()
    unitCount: number;

    @Column({ unique: true })
    code: string; // Education Ministry Code

    @ManyToOne(() => GradeLevel, { nullable: false })
    @JoinColumn({ name: 'gradeLevelId' })
    gradeLevel: GradeLevel;

    @Column()
    gradeLevelId: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}

