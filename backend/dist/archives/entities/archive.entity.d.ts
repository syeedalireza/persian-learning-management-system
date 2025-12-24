import { User } from '../../users/entities/user.entity';
export declare class Archive {
    id: string;
    title: string;
    description: string;
    fileUrl: string;
    fileKey: string;
    mimeType: string;
    size: number;
    category: string;
    originalName: string;
    uploadedBy: User;
    uploadedById: string;
    createdAt: Date;
}
