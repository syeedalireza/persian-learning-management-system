import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getTeacherDashboard(req: any): Promise<{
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
    getStudentDashboard(req: any): Promise<{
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
            type: import("../school/entities/discipline-log.entity").DisciplineType;
        }[];
        recentDiscipline: {
            id: string;
            studentName: string;
            type: import("../school/entities/discipline-log.entity").DisciplineType;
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
}
