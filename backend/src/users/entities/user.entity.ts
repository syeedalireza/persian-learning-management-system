import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, OneToOne, ManyToMany, JoinTable } from 'typeorm';
import { Role } from '../../common/enums/role.enum';
import { Enrollment } from '../../courses/entities/enrollment.entity';
import { Classroom } from '../../school/entities/classroom.entity';
import { StudentProfile } from './student-profile.entity';
import { TeacherProfile } from './teacher-profile.entity';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true, nullable: true })
    nationalCode: string;

    @Column({ unique: true, nullable: true })
    email: string;

    @Column({ select: false })
    passwordHash: string;

    @Column({ nullable: true })
    firstName: string; // Optional, mainly for Admin or fallback

    @Column({ nullable: true })
    lastName: string; // Optional, mainly for Admin or fallback

    @Column({ nullable: true })
    phone: string;

    @Column({ nullable: true })
    address: string;

    @Column({ nullable: true })
    profileImage: string; // URL or path to profile image

    @Column({ nullable: true })
    signatureImage: string; // URL or path to signature image

    @Column({
        type: 'simple-array',
        nullable: true,
    })
    roles: Role[] = [Role.STUDENT];

    @Column({ default: true })
    isActive: boolean;

    @Column({ nullable: true })
    lastLogin: Date;

    @OneToOne(() => StudentProfile, (profile) => profile.user, { cascade: true })
    studentProfile: StudentProfile;

    @OneToOne(() => TeacherProfile, (profile) => profile.user, { cascade: true })
    teacherProfile: TeacherProfile;

    @OneToMany(() => Enrollment, (enrollment) => enrollment.user)
    enrollments: Enrollment[];

    @ManyToMany(() => User, (user) => user.parents)
    @JoinTable({
        name: 'parent_student_relations',
        joinColumn: {
            name: 'parent_id',
            referencedColumnName: 'id',
        },
        inverseJoinColumn: {
            name: 'student_id',
            referencedColumnName: 'id',
        },
    })
    children: User[];

    @ManyToMany(() => User, (user) => user.children)
    parents: User[];

    // Ideally, Classroom assignment should be in a separate history table (ClassEnrollments),
    // but sticking to user.classroom for current assignment as per previous code,
    // though the requirement asks for "ClassEnrollments".
    // I will keep this for convenience or legacy support, but will implement ClassEnrollments separately too.
    @ManyToOne(() => Classroom, (classroom) => classroom.students, { nullable: true })
    classroom: Classroom | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
