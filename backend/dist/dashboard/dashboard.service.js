"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const discipline_log_entity_1 = require("../school/entities/discipline-log.entity");
const weekly_schedule_entity_1 = require("../courses/entities/weekly-schedule.entity");
const schedule_entity_1 = require("../school/entities/schedule.entity");
const student_grade_entity_1 = require("../school/entities/student-grade.entity");
const assignment_entity_1 = require("../courses/entities/assignment.entity");
const submission_entity_1 = require("../courses/entities/submission.entity");
const course_offering_entity_1 = require("../courses/entities/course-offering.entity");
const role_enum_1 = require("../common/enums/role.enum");
const day_of_week_enum_1 = require("../common/enums/day-of-week.enum");
const class_enrollment_entity_1 = require("../school/entities/class-enrollment.entity");
let DashboardService = class DashboardService {
    userRepository;
    disciplineLogRepository;
    weeklyScheduleRepository;
    scheduleRepository;
    studentGradeRepository;
    assignmentRepository;
    submissionRepository;
    courseOfferingRepository;
    classEnrollmentRepository;
    constructor(userRepository, disciplineLogRepository, weeklyScheduleRepository, scheduleRepository, studentGradeRepository, assignmentRepository, submissionRepository, courseOfferingRepository, classEnrollmentRepository) {
        this.userRepository = userRepository;
        this.disciplineLogRepository = disciplineLogRepository;
        this.weeklyScheduleRepository = weeklyScheduleRepository;
        this.scheduleRepository = scheduleRepository;
        this.studentGradeRepository = studentGradeRepository;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.courseOfferingRepository = courseOfferingRepository;
        this.classEnrollmentRepository = classEnrollmentRepository;
    }
    async getKPIs() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const absenteesCount = await this.disciplineLogRepository.count({
            where: {
                type: discipline_log_entity_1.DisciplineType.ABSENCE,
                date: (0, typeorm_2.Between)(today, tomorrow),
            },
        });
        const activeThreshold = new Date(Date.now() - 15 * 60 * 1000);
        const onlineTeachers = await this.userRepository.count({
            where: {
                roles: (0, typeorm_2.Like)(`%${role_enum_1.Role.TEACHER}%`),
                lastLogin: (0, typeorm_2.MoreThan)(activeThreshold),
            },
        });
        const pendingGradesCount = await this.assignmentRepository.count({
            where: {
                dueDate: (0, typeorm_2.LessThan)(new Date()),
            },
        });
        const smsCredit = 5420;
        const onlineUsers = await this.userRepository.count({
            where: {
                lastLogin: (0, typeorm_2.MoreThan)(activeThreshold),
            },
        });
        return {
            absentees: absenteesCount,
            teacherStatus: { online: onlineTeachers },
            pendingGrades: pendingGradesCount,
            smsCredit,
            onlineUsers,
        };
    }
    async getLiveSchedule() {
        const now = new Date();
        const dayOfWeek = this.getDayOfWeek(now.getDay());
        const schedules = await this.scheduleRepository.find({
            where: {
                dayOfWeek: dayOfWeek,
            },
            relations: ['teacher', 'classroom', 'course'],
            take: 10,
        });
        return schedules.map(s => ({
            id: s.id,
            className: s.classroom?.title || 'Unknown Class',
            teacherName: s.teacher ? `${s.teacher.firstName} ${s.teacher.lastName}` : 'Unknown',
            subject: s.course?.title || s.subject || 'N/A',
            time: `${s.startTime} - ${s.endTime}`,
        }));
    }
    async getOperations() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const absentees = await this.disciplineLogRepository.find({
            where: {
                type: discipline_log_entity_1.DisciplineType.ABSENCE,
                date: (0, typeorm_2.MoreThan)(today),
            },
            relations: ['student'],
            take: 5,
            order: { createdAt: 'DESC' }
        });
        const recentDiscipline = await this.disciplineLogRepository.find({
            relations: ['student'],
            take: 5,
            order: { createdAt: 'DESC' }
        });
        return {
            absentees: absentees.map(a => ({
                id: a.id,
                studentName: `${a.student.firstName} ${a.student.lastName}`,
                type: a.type,
            })),
            recentDiscipline: recentDiscipline.map(d => ({
                id: d.id,
                studentName: `${d.student.firstName} ${d.student.lastName}`,
                type: d.type,
                description: d.description,
                date: d.date,
            })),
        };
    }
    async getAcademicMonitoring() {
        const gradeTrends = [
            { grade: '10th', average: 16.5 },
            { grade: '11th', average: 15.8 },
            { grade: '12th', average: 14.2 },
        ];
        const lowGrades = await this.studentGradeRepository.find({
            where: { score: (0, typeorm_2.LessThan)(12) },
            relations: ['student', 'course'],
            take: 5,
        });
        return {
            gradeTrends,
            atRisk: lowGrades.map(g => ({
                id: g.student.id,
                name: `${g.student.firstName} ${g.student.lastName}`,
                course: g.course?.title,
                score: g.score,
            })),
            teacherActivity: [
                { name: 'Dr. Ahmadi', lastActivity: '2 hours ago', status: 'Active' },
                { name: 'Mrs. Karimi', lastActivity: '2 days ago', status: 'Inactive' },
            ]
        };
    }
    async getFinancials() {
        return {
            tuitionCollection: {
                collected: 65,
                total: 1000000000,
                received: 650000000
            },
            upcomingChecks: [
                { id: 1, payer: 'Mr. Rezaei', amount: 5000000, dueDate: '2025-01-10' },
                { id: 2, payer: 'Ms. Sohrabi', amount: 3500000, dueDate: '2025-01-12' },
            ]
        };
    }
    async getTeacherDashboard(teacherId) {
        const today = new Date();
        const dayOfWeek = this.getDayOfWeek(today.getDay());
        const currentTime = today.toTimeString().split(' ')[0];
        const todaysSchedules = await this.scheduleRepository.find({
            where: {
                teacher: { id: teacherId },
                dayOfWeek: dayOfWeek,
            },
            relations: ['classroom', 'course'],
            order: { startTime: 'ASC' }
        });
        const currentClass = todaysSchedules.find(s => s.startTime <= currentTime && s.endTime >= currentTime);
        const nextClass = todaysSchedules.find(s => s.startTime > currentTime);
        const myOfferings = await this.courseOfferingRepository.find({
            where: { teacher: { id: teacherId } },
            relations: ['classroom', 'subject', 'classroom.gradeLevel']
        });
        const offeringIds = myOfferings.map(o => o.id);
        let ungradedCount = 0;
        if (offeringIds.length > 0) {
            const assignments = await this.assignmentRepository.find({
                where: { courseOfferingId: (0, typeorm_2.In)(offeringIds) },
                select: ['id']
            });
            const assignmentIds = assignments.map(a => a.id);
            if (assignmentIds.length > 0) {
                ungradedCount = await this.submissionRepository.count({
                    where: {
                        assignmentId: (0, typeorm_2.In)(assignmentIds),
                        score: (0, typeorm_2.IsNull)()
                    }
                });
            }
        }
        const myClasses = myOfferings.map(o => ({
            id: o.id,
            title: o.subject.title,
            classroom: o.classroom.title,
            grade: o.classroom.gradeLevel?.title || '',
        }));
        const atRiskStudents = [];
        return {
            rightNow: currentClass ? {
                id: currentClass.id,
                className: currentClass.classroom.title,
                subject: currentClass.course?.title || currentClass.subject,
                startTime: currentClass.startTime,
                endTime: currentClass.endTime,
                virtualLink: 'https://skyroom.online/ch/school/class101',
            } : null,
            nextClass: nextClass ? {
                className: nextClass.classroom.title,
                subject: nextClass.course?.title || nextClass.subject,
                startTime: nextClass.startTime,
            } : null,
            tasks: {
                ungradedAssignments: ungradedCount,
                upcomingExams: 0,
                gradingDeadlines: 0,
            },
            myClasses,
            atRiskStudents,
        };
    }
    async getStudentDashboard(studentId) {
        const classEnrollment = await this.classEnrollmentRepository.findOne({
            where: { studentId },
            relations: ['classroom']
        });
        if (!classEnrollment) {
            return { error: 'Student not enrolled in any class' };
        }
        const classId = classEnrollment.classId;
        const today = new Date();
        const dayOfWeek = this.getDayOfWeek(today.getDay());
        const todaySchedule = await this.scheduleRepository.find({
            where: {
                classroom: { id: classId },
                dayOfWeek: dayOfWeek
            },
            relations: ['course', 'teacher'],
            order: { startTime: 'ASC' }
        });
        const offerings = await this.courseOfferingRepository.find({
            where: { classroom: { id: classId } }
        });
        const offeringIds = offerings.map(o => o.id);
        let assignments = [];
        if (offeringIds.length > 0) {
            assignments = await this.assignmentRepository.find({
                where: {
                    courseOfferingId: (0, typeorm_2.In)(offeringIds),
                    dueDate: (0, typeorm_2.MoreThan)(new Date())
                },
                order: { dueDate: 'ASC' },
                take: 10,
                relations: ['courseOffering', 'courseOffering.subject']
            });
        }
        const recentGrades = await this.studentGradeRepository.find({
            where: { student: { id: studentId } },
            order: { date: 'DESC' },
            take: 5,
            relations: ['course']
        });
        const absences = await this.disciplineLogRepository.count({
            where: {
                studentId: studentId,
                type: discipline_log_entity_1.DisciplineType.ABSENCE
            }
        });
        const nextDeadline = assignments.length > 0 ? assignments[0] : null;
        return {
            headsUp: {
                timeline: todaySchedule.map(s => ({
                    id: s.id,
                    subject: s.course?.title || s.subject,
                    time: `${s.startTime} - ${s.endTime}`,
                    isCurrent: this.isCurrentClass(s.startTime, s.endTime)
                })),
                closureStatus: {
                    isOpen: true,
                    message: "مدرسه دایر است"
                },
                countdown: nextDeadline ? {
                    title: nextDeadline.title,
                    dueDate: nextDeadline.dueDate,
                    daysLeft: Math.ceil((new Date(nextDeadline.dueDate).getTime() - Date.now()) / (1000 * 3600 * 24))
                } : null
            },
            homework: assignments.map(a => ({
                id: a.id,
                title: a.title,
                course: a.courseOffering?.subject?.title || 'Unknown Course',
                dueDate: a.dueDate,
                urgency: this.getUrgency(a.dueDate)
            })),
            grades: {
                recent: recentGrades.map(g => ({
                    id: g.id,
                    title: g.title,
                    score: g.score,
                    maxScore: g.maxScore,
                    course: g.course?.title,
                    isTrendUp: true
                })),
                trend: []
            },
            discipline: {
                absences: absences
            }
        };
    }
    isCurrentClass(start, end) {
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const [startH, startM] = start.split(':').map(Number);
        const [endH, endM] = end.split(':').map(Number);
        const startMinutes = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;
        return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    }
    getUrgency(dueDate) {
        const now = new Date();
        const diff = new Date(dueDate).getTime() - now.getTime();
        const hours = diff / (1000 * 3600);
        if (hours < 24)
            return 'RED';
        if (hours < 72)
            return 'YELLOW';
        return 'GREEN';
    }
    getDayOfWeek(dayIndex) {
        const days = [
            day_of_week_enum_1.DayOfWeek.SUNDAY,
            day_of_week_enum_1.DayOfWeek.MONDAY,
            day_of_week_enum_1.DayOfWeek.TUESDAY,
            day_of_week_enum_1.DayOfWeek.WEDNESDAY,
            day_of_week_enum_1.DayOfWeek.THURSDAY,
            day_of_week_enum_1.DayOfWeek.FRIDAY,
            day_of_week_enum_1.DayOfWeek.SATURDAY
        ];
        return days[dayIndex];
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(discipline_log_entity_1.DisciplineLog)),
    __param(2, (0, typeorm_1.InjectRepository)(weekly_schedule_entity_1.WeeklySchedule)),
    __param(3, (0, typeorm_1.InjectRepository)(schedule_entity_1.Schedule)),
    __param(4, (0, typeorm_1.InjectRepository)(student_grade_entity_1.StudentGrade)),
    __param(5, (0, typeorm_1.InjectRepository)(assignment_entity_1.Assignment)),
    __param(6, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __param(7, (0, typeorm_1.InjectRepository)(course_offering_entity_1.CourseOffering)),
    __param(8, (0, typeorm_1.InjectRepository)(class_enrollment_entity_1.ClassEnrollment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map