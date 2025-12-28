import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { TeachersService } from './teachers.service';
import { User } from './entities/user.entity';
import { StudentProfile } from './entities/student-profile.entity';
import { TeacherProfile } from './entities/teacher-profile.entity';
import { ConfigModule } from '@nestjs/config';
import { UsersController } from './users.controller';
import { TeachersController } from './teachers.controller';
import { ParentsController } from './parents.controller';
import { ParentsService } from './parents.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, StudentProfile, TeacherProfile]),
        ConfigModule,
        MulterModule.register({
            dest: './uploads/profiles',
        }),
    ],
    providers: [UsersService, TeachersService, ParentsService],
    controllers: [UsersController, TeachersController, ParentsController],
    exports: [UsersService, TeachersService, ParentsService],
})
export class UsersModule { }
