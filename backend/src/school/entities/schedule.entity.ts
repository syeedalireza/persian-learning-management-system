import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn } from 'typeorm';
import { DayOfWeek } from '../../common/enums/day-of-week.enum';
import { AcademicYear } from './academic-year.entity';
import { CourseOffering } from '../../courses/entities/course-offering.entity';

@Entity('schedules')
export class Schedule {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => CourseOffering, { nullable: false })
    @JoinColumn({ name: 'courseOfferingId' })
    courseOffering: CourseOffering;

    @Column()
    courseOfferingId: string;

    @ManyToOne(() => AcademicYear, { nullable: false })
    academicYear: AcademicYear;

    @Column({
        type: 'enum',
        enum: DayOfWeek,
    })
    dayOfWeek: DayOfWeek;

    @Column({ type: 'time' })
    startTime: string;

    @Column({ type: 'time' })
    endTime: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}


