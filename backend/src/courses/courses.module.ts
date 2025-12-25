import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { SectionsService } from './sections.service';
import { SectionsController } from './sections.controller';
import { LessonsService } from './lessons.service';
import { LessonsController } from './lessons.controller';
import { Course } from './entities/course.entity';
import { Section } from './entities/section.entity';
import { Lesson } from './entities/lesson.entity';
import { Enrollment } from './entities/enrollment.entity';
import { Subject } from './entities/subject.entity';
import { CourseOffering } from './entities/course-offering.entity';
import { WeeklySchedule } from './entities/weekly-schedule.entity';
import { Assignment } from './entities/assignment.entity';
import { Submission } from './entities/submission.entity';
import { Gradebook } from './entities/gradebook.entity';
import { GradeLevel } from '../school/entities/grade-level.entity';
import { Classroom } from '../school/entities/classroom.entity';
import { Schedule } from '../school/entities/schedule.entity';
import { User } from '../users/entities/user.entity';

@Module({
    imports: [TypeOrmModule.forFeature([
        Course,
        Section,
        Lesson,
        Enrollment,
        Subject,
        CourseOffering,
        WeeklySchedule,
        Assignment,
        Submission,
        Gradebook,
        GradeLevel,
        Classroom,
        Schedule,
        User
    ])],
    controllers: [CoursesController, SectionsController, LessonsController],
    providers: [CoursesService, SectionsService, LessonsService],
    exports: [CoursesService],
})
export class CoursesModule { }
