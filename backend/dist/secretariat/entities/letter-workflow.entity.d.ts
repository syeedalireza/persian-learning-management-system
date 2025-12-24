import { Letter } from './letter.entity';
import { User } from '../../users/entities/user.entity';
export declare enum WorkflowActionType {
    ACTION = "ACTION",
    INFO = "INFO",
    SIGN = "SIGN"
}
export declare class LetterWorkflow {
    id: string;
    letter: Letter;
    letterId: string;
    senderUser: User;
    senderUserId: string;
    receiverUser: User;
    receiverUserId: string;
    actionType: WorkflowActionType;
    paraph: string;
    sentAt: Date;
    viewedAt: Date;
    actionReport: string;
}
