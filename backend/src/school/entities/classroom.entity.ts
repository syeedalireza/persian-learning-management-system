import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { GradeLevel } from './grade-level.entity';
import { AcademicYear } from './academic-year.entity';

@Entity('classrooms')
export class Classroom {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string; // Changed from name

    @ManyToOne(() => GradeLevel, (gradeLevel) => gradeLevel.classrooms, { nullable: false, eager: true })
    @JoinColumn({ name: 'gradeLevelId' })
    gradeLevel: GradeLevel;

    @Column()
    gradeLevelId: number;

    @ManyToOne(() => AcademicYear, (academicYear) => academicYear.classrooms, { nullable: false, eager: true })
    @JoinColumn({ name: 'academicYearId' })
    academicYear: AcademicYear;

    @Column()
    academicYearId: string;

    // Students are linked through ClassEnrollment entity, not directly
    // Use ClassEnrollment repository to query students for this classroom
}
