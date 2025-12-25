"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const platform_express_1 = require("@nestjs/platform-express");
const users_service_1 = require("./users.service");
const teachers_service_1 = require("./teachers.service");
const user_entity_1 = require("./entities/user.entity");
const student_profile_entity_1 = require("./entities/student-profile.entity");
const teacher_profile_entity_1 = require("./entities/teacher-profile.entity");
const config_1 = require("@nestjs/config");
const users_controller_1 = require("./users.controller");
const teachers_controller_1 = require("./teachers.controller");
let UsersModule = class UsersModule {
};
exports.UsersModule = UsersModule;
exports.UsersModule = UsersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.User, student_profile_entity_1.StudentProfile, teacher_profile_entity_1.TeacherProfile]),
            config_1.ConfigModule,
            platform_express_1.MulterModule.register({
                dest: './uploads/profiles',
            }),
        ],
        providers: [users_service_1.UsersService, teachers_service_1.TeachersService],
        controllers: [users_controller_1.UsersController, teachers_controller_1.TeachersController],
        exports: [users_service_1.UsersService, teachers_service_1.TeachersService],
    })
], UsersModule);
//# sourceMappingURL=users.module.js.map