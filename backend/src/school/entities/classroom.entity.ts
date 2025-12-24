import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';
import { GradeLevel } from './grade-level.entity';
import { User } from '../../users/entities/user.entity';
import { AcademicYear } from './academic-year.entity';

@Entity('classrooms')
export class Classroom {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string; // Changed from name

    @ManyToOne(() => GradeLevel, (gradeLevel) => gradeLevel.classrooms, { nullable: false, eager: true })
    gradeLevel: GradeLevel;

    @ManyToOne(() => AcademicYear, (academicYear) => academicYear.classrooms, { nullable: false, eager: true })
    academicYear: AcademicYear;

    @OneToMany(() => User, (user) => user.classroom)
    students: User[];
}
