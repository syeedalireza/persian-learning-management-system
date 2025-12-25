import { Gender } from '../../common/enums/gender.enum';
export declare class CreateStudentDto {
    nationalCode: string;
    firstName: string;
    lastName: string;
    fatherName: string;
    password?: string;
    phone: string;
    parentPhone: string;
    address?: string;
    major: string;
    studentCode?: string;
    classroomId?: string;
    gender?: Gender;
}
