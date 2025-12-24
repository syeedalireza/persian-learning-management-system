import { User } from '../../users/entities/user.entity';
export declare enum RequestType {
    LEAVE = "LEAVE",
    LOAN = "LOAN",
    CERTIFICATE = "CERTIFICATE",
    OTHER = "OTHER"
}
export declare enum RequestStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare class AdministrativeRequest {
    id: string;
    requester: User;
    requesterId: string;
    type: RequestType;
    details: any;
    status: RequestStatus;
    createdAt: Date;
    updatedAt: Date;
}
