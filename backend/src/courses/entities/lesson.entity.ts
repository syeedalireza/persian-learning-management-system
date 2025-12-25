import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Section } from './section.entity';
import { User } from '../../users/entities/user.entity';
import { GradeLevel } from '../../school/entities/grade-level.entity';
import { Classroom } from '../../school/entities/classroom.entity';

export enum LessonType {
    VIDEO = 'video',
    QUIZ = 'quiz',
    ARTICLE = 'article',
}

@Entity('lessons')
export class Lesson {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({
        type: 'enum',
        enum: LessonType,
        default: LessonType.VIDEO,
    })
    type: LessonType;

    @Column({ nullable: true })
    contentUrl: string;

    @Column({ type: 'text', nullable: true })
    textContent: string;

    @Column({ default: 0 })
    durationMinutes: number;

    @Column({ default: false })
    isFreePreview: boolean;

    @Column({ default: 0 })
    order: number;

    // Relations
    @ManyToOne(() => Section, (section) => section.lessons, { nullable: true, onDelete: 'SET NULL' })
    section: Section;

    @ManyToOne(() => GradeLevel, { nullable: true, eager: true })
    gradeLevel: GradeLevel;

    @ManyToOne(() => User, { nullable: true, eager: true })
    teacher: User;

    @ManyToOne(() => Classroom, { nullable: true, eager: true })
    classroom: Classroom;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
