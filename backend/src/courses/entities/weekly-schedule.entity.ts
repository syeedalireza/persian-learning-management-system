import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CourseOffering } from './course-offering.entity';
import { DayOfWeek } from '../../common/enums/day-of-week.enum';

@Entity('weekly_schedules')
export class WeeklySchedule {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => CourseOffering, (offering) => offering.weeklySchedules, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'courseOfferingId' })
    courseOffering: CourseOffering;

    @Column()
    courseOfferingId: string;

    @Column({
        type: 'enum',
        enum: DayOfWeek,
    })
    dayOfWeek: DayOfWeek;

    @Column()
    timeSlot: string; // e.g. "10-12" or "10:00-12:00"
}

