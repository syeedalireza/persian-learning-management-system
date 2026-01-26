import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Classroom } from '../../school/entities/classroom.entity';
import { Subject } from './subject.entity';
import { User } from '../../users/entities/user.entity';
import { WeeklySchedule } from './weekly-schedule.entity';
import { AcademicYear } from '../../school/entities/academic-year.entity';

@Entity('course_offerings')
export class CourseOffering {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Classroom, { nullable: false, eager: true })
    @JoinColumn({ name: 'classroomId' })
    classroom: Classroom;

    @Column()
    classroomId: string;

    @ManyToOne(() => Subject, { nullable: false, eager: true })
    @JoinColumn({ name: 'subjectId' })
    subject: Subject;

    @Column()
    subjectId: string;

    @ManyToOne(() => User, { nullable: false, eager: true })
    @JoinColumn({ name: 'teacherId' })
    teacher: User;

    @Column()
    teacherId: string;

    @ManyToOne(() => AcademicYear, { nullable: false })
    @JoinColumn({ name: 'academicYearId' })
    academicYear: AcademicYear;

    @Column()
    academicYearId: string;

    @OneToMany(() => WeeklySchedule, (schedule) => schedule.courseOffering)
    weeklySchedules: WeeklySchedule[];
}

