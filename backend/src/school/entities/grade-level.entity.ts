import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Classroom } from './classroom.entity';

@Entity('grade_levels')
export class GradeLevel {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column({ unique: true })
    title: string;

    @Column({ nullable: true })
    description: string;

    @OneToMany(() => Classroom, (classroom) => classroom.gradeLevel)
    classrooms: Classroom[];

    // Subjects for this grade level
    // Note: Due to circular dependency, we don't import Subject here
    // Use repository to query subjects by gradeLevelId when needed
}

