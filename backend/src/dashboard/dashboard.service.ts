import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, MoreThan, In, Like, IsNull } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { DisciplineLog, DisciplineType } from '../school/entities/discipline-log.entity';
import { WeeklySchedule } from '../courses/entities/weekly-schedule.entity';
import { Schedule } from '../school/entities/schedule.entity';
import { StudentGrade } from '../school/entities/student-grade.entity';
import { Assignment } from '../courses/entities/assignment.entity';
import { Submission } from '../courses/entities/submission.entity';
import { CourseOffering } from '../courses/entities/course-offering.entity';
import { Role } from '../common/enums/role.enum';
import { DayOfWeek } from '../common/enums/day-of-week.enum';

import { ClassEnrollment } from '../school/entities/class-enrollment.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(DisciplineLog)
    private disciplineLogRepository: Repository<DisciplineLog>,
    @InjectRepository(WeeklySchedule)
    private weeklyScheduleRepository: Repository<WeeklySchedule>,
    @InjectRepository(Schedule)
    private scheduleRepository: Repository<Schedule>,
    @InjectRepository(StudentGrade)
    private studentGradeRepository: Repository<StudentGrade>,
    @InjectRepository(Assignment)
    private assignmentRepository: Repository<Assignment>,
    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,
    @InjectRepository(CourseOffering)
    private courseOfferingRepository: Repository<CourseOffering>,
    @InjectRepository(ClassEnrollment)
    private classEnrollmentRepository: Repository<ClassEnrollment>,
  ) {}

  async getKPIs() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 1. Absentees
    const absenteesCount = await this.disciplineLogRepository.count({
      where: {
        type: DisciplineType.ABSENCE,
        date: Between(today, tomorrow),
      },
    });

    // 2. Teacher Status (Teachers with class now but not logged in recently)
    // Simplified: Just count teachers online now vs total teachers
    const activeThreshold = new Date(Date.now() - 15 * 60 * 1000); // 15 mins
    const onlineTeachers = await this.userRepository.count({
      where: {
        roles: Like(`%${Role.TEACHER}%`) as any,
        lastLogin: MoreThan(activeThreshold),
      },
    });
    // Note: TypeORM simple-array query might need Like '%teacher%' if using string search, 
    // but here we'll assume exact match works or adjust later. 
    // Actually, simple-array stores as comma separated string.
    // Ideally use Like for roles.
    
    // 3. Pending Grades (Assignments due in past 7 days)
    const pendingGradesCount = await this.assignmentRepository.count({
      where: {
        dueDate: LessThan(new Date()),
        // assuming we check if graded... simplified for now
      },
    });

    // 4. SMS Credit (Mock)
    const smsCredit = 5420;

    // 5. Online Users
    const onlineUsers = await this.userRepository.count({
      where: {
        lastLogin: MoreThan(activeThreshold),
      },
    });

    return {
      absentees: absenteesCount,
      teacherStatus: { online: onlineTeachers }, // TODO: Improve logic to check against schedule
      pendingGrades: pendingGradesCount,
      smsCredit,
      onlineUsers,
    };
  }

  async getLiveSchedule() {
    // Determine current day and time slot
    const now = new Date();
    const dayOfWeek = this.getDayOfWeek(now.getDay());
    // Simplified time check - just returning all schedules for today for now
    // In a real app, we'd filter by time range
    
    // Fetch from Schedule (School module)
    const schedules = await this.scheduleRepository.find({
      where: {
        dayOfWeek: dayOfWeek,
      },
      relations: ['courseOffering', 'courseOffering.classroom', 'courseOffering.teacher', 'courseOffering.subject'],
      take: 10, // Limit for dashboard
    });

    return schedules.map(s => ({
        id: s.id,
        className: s.courseOffering?.classroom?.title || 'Unknown Class',
        teacherName: s.courseOffering?.teacher ? `${s.courseOffering.teacher.firstName} ${s.courseOffering.teacher.lastName}` : 'Unknown',
        subject: s.courseOffering?.subject?.title || 'N/A',
        time: `${s.startTime} - ${s.endTime}`,
    }));
  }

  async getOperations() {
    // Smart Absentees List
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const absentees = await this.disciplineLogRepository.find({
      where: {
        type: DisciplineType.ABSENCE,
        date: MoreThan(today), // any log since start of today
      },
      relations: ['student'],
      take: 5,
      order: { createdAt: 'DESC' }
    });

    // Recent Discipline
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
    // Grade Trends (Mocked for now as we need complex aggregation)
    const gradeTrends = [
        { grade: '10th', average: 16.5 },
        { grade: '11th', average: 15.8 },
        { grade: '12th', average: 14.2 },
    ];

    // At Risk Students (Mocked or simple query)
    // Find students with average < 12 (Need to calculate average from StudentGrade)
    // Simplified: Fetch random 3 low grades
    const lowGrades = await this.studentGradeRepository.find({
        where: { score: LessThan(12) },
        relations: ['student', 'courseOffering', 'courseOffering.subject'],
        take: 5,
    });

    return {
        gradeTrends,
        atRisk: lowGrades.map(g => ({
            id: g.student.id,
            name: `${g.student.firstName} ${g.student.lastName}`,
            course: g.courseOffering?.subject?.title || 'N/A',
            score: g.score,
        })),
        teacherActivity: [
            { name: 'Dr. Ahmadi', lastActivity: '2 hours ago', status: 'Active' },
            { name: 'Mrs. Karimi', lastActivity: '2 days ago', status: 'Inactive' },
        ]
    };
  }

  async getFinancials() {
      // Mock Financial Data
      return {
          tuitionCollection: {
              collected: 65, // percent
              total: 1000000000,
              received: 650000000
          },
          upcomingChecks: [
              { id: 1, payer: 'Mr. Rezaei', amount: 5000000, dueDate: '2025-01-10' },
              { id: 2, payer: 'Ms. Sohrabi', amount: 3500000, dueDate: '2025-01-12' },
          ]
      };
  }

  async getTeacherDashboard(teacherId: string) {
    const today = new Date();
    const dayOfWeek = this.getDayOfWeek(today.getDay());
    const currentTime = today.toTimeString().split(' ')[0]; // HH:MM:SS

    // 1. Right Now Widget
    const todaysSchedules = await this.scheduleRepository.find({
      where: {
        courseOffering: { teacher: { id: teacherId } },
        dayOfWeek: dayOfWeek,
      },
      relations: ['courseOffering', 'courseOffering.classroom', 'courseOffering.subject'],
      order: { startTime: 'ASC' }
    });

    const currentClass = todaysSchedules.find(s => 
      s.startTime <= currentTime && s.endTime >= currentTime
    );

    const nextClass = todaysSchedules.find(s => s.startTime > currentTime);

    // 2. Tasks & My Classes
    const myOfferings = await this.courseOfferingRepository.find({
      where: { teacher: { id: teacherId } },
      relations: ['classroom', 'subject', 'classroom.gradeLevel']
    });
    const offeringIds = myOfferings.map(o => o.id);

    let ungradedCount = 0;
    if (offeringIds.length > 0) {
      const assignments = await this.assignmentRepository.find({
        where: { courseOfferingId: In(offeringIds) },
        select: ['id']
      });
      const assignmentIds = assignments.map(a => a.id);
      
      if (assignmentIds.length > 0) {
        ungradedCount = await this.submissionRepository.count({
           where: { 
             assignmentId: In(assignmentIds),
             score: IsNull()
           } 
        });
      }
    }

    const myClasses = myOfferings.map(o => ({
      id: o.id,
      title: o.subject.title, // Assuming Subject has title
      classroom: o.classroom.title, // Assuming Classroom has title
      grade: o.classroom.gradeLevel?.title || '',
    }));

    // 3. At Risk Students (Mock/Simplified)
    const atRiskStudents = []; 

    return {
      rightNow: currentClass ? {
        id: currentClass.id,
        className: currentClass.courseOffering?.classroom?.title || 'N/A',
        subject: currentClass.courseOffering?.subject?.title || 'N/A',
        startTime: currentClass.startTime,
        endTime: currentClass.endTime,
        virtualLink: 'https://skyroom.online/ch/school/class101',
      } : null,
      nextClass: nextClass ? {
         className: nextClass.courseOffering?.classroom?.title || 'N/A',
         subject: nextClass.courseOffering?.subject?.title || 'N/A',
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

  async getStudentDashboard(studentId: string) {
    // 1. Get Student Class info
    const classEnrollment = await this.classEnrollmentRepository.findOne({
        where: { studentId },
        relations: ['classroom']
    });

    if (!classEnrollment) {
        return { error: 'Student not enrolled in any class' };
    }

    const classroomId = classEnrollment.classroomId;
    const today = new Date();
    const dayOfWeek = this.getDayOfWeek(today.getDay());

    // 2. Timeline (Schedule for today)
    const todaySchedule = await this.scheduleRepository.find({
        where: {
            courseOffering: { classroom: { id: classroomId } },
            dayOfWeek: dayOfWeek
        },
        relations: ['courseOffering', 'courseOffering.subject', 'courseOffering.teacher'],
        order: { startTime: 'ASC' }
    });

    // 3. Homework Hub (Assignments)
    // Find CourseOfferings for this class
    const offerings = await this.courseOfferingRepository.find({
        where: { classroom: { id: classroomId } }
    });
    const offeringIds = offerings.map(o => o.id);

    let assignments: Assignment[] = [];
    if (offeringIds.length > 0) {
        assignments = await this.assignmentRepository.find({
            where: {
                courseOfferingId: In(offeringIds),
                dueDate: MoreThan(new Date()) // Only future assignments
            },
            order: { dueDate: 'ASC' },
            take: 10,
            relations: ['courseOffering', 'courseOffering.subject'] // relations might differ based on entity structure
        });
    }

    // 4. Recent Grades
    const recentGrades = await this.studentGradeRepository.find({
        where: { student: { id: studentId } },
        order: { date: 'DESC' },
        take: 5,
        relations: ['courseOffering', 'courseOffering.subject']
    });

    // 5. Discipline (Absences)
    const absences = await this.disciplineLogRepository.count({
        where: {
            studentId: studentId,
            type: DisciplineType.ABSENCE
        }
    });

    // 6. Countdown (Next big event - simplified to next assignment or mock)
    // For now, let's pick the closest assignment as "Next Deadline"
    const nextDeadline = assignments.length > 0 ? assignments[0] : null;

    return {
        headsUp: {
            timeline: todaySchedule.map(s => ({
                id: s.id,
                subject: s.courseOffering?.subject?.title || 'N/A',
                time: `${s.startTime} - ${s.endTime}`,
                isCurrent: this.isCurrentClass(s.startTime, s.endTime)
            })),
            closureStatus: {
                isOpen: true, // Mocked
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
                course: g.courseOffering?.subject?.title || 'N/A',
                isTrendUp: true // Mock trend calculation for now
            })),
            trend: [] // TODO: Implement full trend logic
        },
        discipline: {
            absences: absences
        }
    };
  }

  private isCurrentClass(start: string, end: string): boolean {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      
      const [startH, startM] = start.split(':').map(Number);
      const [endH, endM] = end.split(':').map(Number);
      
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  }

  private getUrgency(dueDate: Date): 'RED' | 'YELLOW' | 'GREEN' {
      const now = new Date();
      const diff = new Date(dueDate).getTime() - now.getTime();
      const hours = diff / (1000 * 3600);
      
      if (hours < 24) return 'RED';
      if (hours < 72) return 'YELLOW';
      return 'GREEN';
  }

  private getDayOfWeek(dayIndex: number): DayOfWeek {
      const days = [
          DayOfWeek.SUNDAY,
          DayOfWeek.MONDAY,
          DayOfWeek.TUESDAY,
          DayOfWeek.WEDNESDAY,
          DayOfWeek.THURSDAY,
          DayOfWeek.FRIDAY,
          DayOfWeek.SATURDAY
      ];
      return days[dayIndex];
  }
}
