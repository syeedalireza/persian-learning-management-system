import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SchoolService } from './school.service';
import { SchoolController } from './school.controller';
import { AcademicYear } from './entities/academic-year.entity';
import { Classroom } from './entities/classroom.entity';
import { GradeLevel } from './entities/grade-level.entity';
import { Schedule } from './entities/schedule.entity';
import { StudentGrade } from './entities/student-grade.entity';
import { ClassEnrollment } from './entities/class-enrollment.entity';
import { DisciplineLog } from './entities/discipline-log.entity';
import { Lesson } from '../courses/entities/lesson.entity';
import { SchoolSettings } from './entities/school-settings.entity';
import { User } from '../users/entities/user.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            AcademicYear,
            Classroom,
            GradeLevel,
            Schedule, 
            StudentGrade, 
            ClassEnrollment,
            DisciplineLog,
            Lesson,
            SchoolSettings,
            User
        ]),
    ],
    controllers: [SchoolController],
    providers: [SchoolService],
    exports: [SchoolService],
})
export class SchoolModule { }
