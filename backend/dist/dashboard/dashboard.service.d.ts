import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { DisciplineLog, DisciplineType } from '../school/entities/discipline-log.entity';
import { WeeklySchedule } from '../courses/entities/weekly-schedule.entity';
import { Schedule } from '../school/entities/schedule.entity';
import { StudentGrade } from '../school/entities/student-grade.entity';
import { Assignment } from '../courses/entities/assignment.entity';
import { Submission } from '../courses/entities/submission.entity';
import { CourseOffering } from '../courses/entities/course-offering.entity';
import { ClassEnrollment } from '../school/entities/class-enrollment.entity';
export declare class DashboardService {
    private userRepository;
    private disciplineLogRepository;
    private weeklyScheduleRepository;
    private scheduleRepository;
    private studentGradeRepository;
    private assignmentRepository;
    private submissionRepository;
    private courseOfferingRepository;
    private classEnrollmentRepository;
    constructor(userRepository: Repository<User>, disciplineLogRepository: Repository<DisciplineLog>, weeklyScheduleRepository: Repository<WeeklySchedule>, scheduleRepository: Repository<Schedule>, studentGradeRepository: Repository<StudentGrade>, assignmentRepository: Repository<Assignment>, submissionRepository: Repository<Submission>, courseOfferingRepository: Repository<CourseOffering>, classEnrollmentRepository: Repository<ClassEnrollment>);
    getKPIs(): Promise<{
        absentees: number;
        teacherStatus: {
            online: number;
        };
        pendingGrades: number;
        smsCredit: number;
        onlineUsers: number;
    }>;
    getLiveSchedule(): Promise<{
        id: string;
        className: string;
        teacherName: string;
        subject: string;
        time: string;
    }[]>;
    getOperations(): Promise<{
        absentees: {
            id: string;
            studentName: string;
            type: DisciplineType;
        }[];
        recentDiscipline: {
            id: string;
            studentName: string;
            type: DisciplineType;
            description: string;
            date: Date;
        }[];
    }>;
    getAcademicMonitoring(): Promise<{
        gradeTrends: {
            grade: string;
            average: number;
        }[];
        atRisk: {
            id: string;
            name: string;
            course: string;
            score: number;
        }[];
        teacherActivity: {
            name: string;
            lastActivity: string;
            status: string;
        }[];
    }>;
    getFinancials(): Promise<{
        tuitionCollection: {
            collected: number;
            total: number;
            received: number;
        };
        upcomingChecks: {
            id: number;
            payer: string;
            amount: number;
            dueDate: string;
        }[];
    }>;
    getTeacherDashboard(teacherId: string): Promise<{
        rightNow: {
            id: string;
            className: string;
            subject: string;
            startTime: string;
            endTime: string;
            virtualLink: string;
        } | null;
        nextClass: {
            className: string;
            subject: string;
            startTime: string;
        } | null;
        tasks: {
            ungradedAssignments: number;
            upcomingExams: number;
            gradingDeadlines: number;
        };
        myClasses: {
            id: string;
            title: string;
            classroom: string;
            grade: string;
        }[];
        atRiskStudents: never[];
    }>;
    getStudentDashboard(studentId: string): Promise<{
        error: string;
        headsUp?: undefined;
        homework?: undefined;
        grades?: undefined;
        discipline?: undefined;
    } | {
        headsUp: {
            timeline: {
                id: string;
                subject: string;
                time: string;
                isCurrent: boolean;
            }[];
            closureStatus: {
                isOpen: boolean;
                message: string;
            };
            countdown: {
                title: string;
                dueDate: Date;
                daysLeft: number;
            } | null;
        };
        homework: {
            id: string;
            title: string;
            course: string;
            dueDate: Date;
            urgency: "RED" | "YELLOW" | "GREEN";
        }[];
        grades: {
            recent: {
                id: string;
                title: string;
                score: number;
                maxScore: number;
                course: string;
                isTrendUp: boolean;
            }[];
            trend: never[];
        };
        discipline: {
            absences: number;
        };
        error?: undefined;
    }>;
    private isCurrentClass;
    private getUrgency;
    private getDayOfWeek;
}
