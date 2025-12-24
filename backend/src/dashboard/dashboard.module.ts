import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { DisciplineLog } from '../school/entities/discipline-log.entity';
import { WeeklySchedule } from '../courses/entities/weekly-schedule.entity';
import { Schedule } from '../school/entities/schedule.entity';
import { StudentGrade } from '../school/entities/student-grade.entity';
import { Assignment } from '../courses/entities/assignment.entity';
import { Submission } from '../courses/entities/submission.entity';
import { CourseOffering } from '../courses/entities/course-offering.entity';
import { ClassEnrollment } from '../school/entities/class-enrollment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      DisciplineLog,
      WeeklySchedule,
      Schedule,
      StudentGrade,
      Assignment,
      Submission,
      CourseOffering,
      ClassEnrollment,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}

