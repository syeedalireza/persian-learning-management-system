import { User } from '../../users/entities/user.entity';
import { Category } from './category.entity';
import { Section } from './section.entity';
import { Enrollment } from './enrollment.entity';
export declare class Course {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    price: number;
    thumbnailUrl: string;
    instructor: User;
    category: Category;
    sections: Section[];
    enrollments: Enrollment[];
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
}
