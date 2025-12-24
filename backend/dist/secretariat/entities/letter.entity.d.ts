import { User } from '../../users/entities/user.entity';
import { LetterWorkflow } from './letter-workflow.entity';
export declare enum LetterType {
    INCOMING = "INCOMING",
    OUTGOING = "OUTGOING",
    INTERNAL = "INTERNAL"
}
export declare enum LetterStatus {
    DRAFT = "DRAFT",
    FINALIZED = "FINALIZED",
    ARCHIVED = "ARCHIVED"
}
export declare enum LetterPriority {
    NORMAL = "NORMAL",
    URGENT = "URGENT",
    IMMEDIATE = "IMMEDIATE"
}
export declare enum LetterConfidentiality {
    NORMAL = "NORMAL",
    CONFIDENTIAL = "CONFIDENTIAL",
    SECRET = "SECRET"
}
export declare class Letter {
    id: string;
    indicatorNumber: string;
    indicatorDate: Date;
    type: LetterType;
    subject: string;
    senderName: string;
    receiverName: string;
    body: string;
    status: LetterStatus;
    priority: LetterPriority;
    confidentiality: LetterConfidentiality;
    attachmentPath: string;
    createdBy: User;
    createdById: string;
    workflows: LetterWorkflow[];
    createdAt: Date;
    updatedAt: Date;
}
