import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Classroom } from '../../school/entities/classroom.entity';
import { Subject } from './subject.entity';
import { User } from '../../users/entities/user.entity';
import { WeeklySchedule } from './weekly-schedule.entity';

@Entity('course_offerings')
export class CourseOffering {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Classroom, { nullable: false })
    @JoinColumn({ name: 'classId' })
    classroom: Classroom;

    @Column()
    classId: string;

    @ManyToOne(() => Subject, { nullable: false })
    @JoinColumn({ name: 'subjectId' })
    subject: Subject;

    @Column()
    subjectId: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'teacherId' })
    teacher: User;

    @Column()
    teacherId: string;

    @OneToMany(() => WeeklySchedule, (schedule) => schedule.courseOffering)
    weeklySchedules: WeeklySchedule[];
}

