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
}

