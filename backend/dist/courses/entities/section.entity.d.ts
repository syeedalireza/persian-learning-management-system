import { Course } from './course.entity';
import { Lesson } from './lesson.entity';
export declare class Section {
    id: string;
    title: string;
    order: number;
    course: Course;
    lessons: Lesson[];
}
