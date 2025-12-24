import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';
import { Course } from './course.entity';
import { Lesson } from './lesson.entity';

@Entity('sections')
export class Section {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ default: 0 })
    order: number;

    @ManyToOne(() => Course, (course) => course.sections, { onDelete: 'CASCADE' })
    course: Course;

    @OneToMany(() => Lesson, (lesson) => lesson.section)
    lessons: Lesson[];
}
