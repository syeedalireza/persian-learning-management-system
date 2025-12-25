import { SecretariatService } from './secretariat.service';
import { CreateLetterDto } from './dto/create-letter.dto';
import { UpdateLetterDto } from './dto/update-letter.dto';
import { CreateAdministrativeRequestDto } from './dto/create-administrative-request.dto';
import { UpdateAdministrativeRequestStatusDto } from './dto/update-administrative-request-status.dto';
import { WorkflowActionType } from './entities/letter-workflow.entity';
export declare class SecretariatController {
    private readonly secretariatService;
    constructor(secretariatService: SecretariatService);
    create(createLetterDto: CreateLetterDto, req: any): Promise<import("./entities/letter.entity").Letter>;
    getCartable(req: any): Promise<import("./entities/letter-workflow.entity").LetterWorkflow[]>;
    refer(id: string, body: {
        receiverUserId: string;
        actionType: WorkflowActionType;
        paraph: string;
    }, req: any): Promise<import("./entities/letter-workflow.entity").LetterWorkflow>;
    findAll(query: any): Promise<import("./entities/letter.entity").Letter[]>;
    findOne(id: string): Promise<{
        relations: import("./entities/letter-relation.entity").LetterRelation[];
        id: string;
        indicatorNumber: string;
        indicatorDate: Date;
        type: import("./entities/letter.entity").LetterType;
        subject: string;
        senderName: string;
        receiverName: string;
        body: string;
        status: import("./entities/letter.entity").LetterStatus;
        priority: import("./entities/letter.entity").LetterPriority;
        confidentiality: import("./entities/letter.entity").LetterConfidentiality;
        attachmentPath: string;
        isOfficial: boolean;
        headerType: string;
        createdBy: import("../users/entities/user.entity").User;
        createdById: string;
        workflows: import("./entities/letter-workflow.entity").LetterWorkflow[];
        attachments: import("./entities/letter-attachment.entity").LetterAttachment[];
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, updateLetterDto: UpdateLetterDto): Promise<import("./entities/letter.entity").Letter>;
    remove(id: string): Promise<import("./entities/letter.entity").Letter>;
    createTemplate(body: {
        title: string;
        body: string;
        category?: string;
    }): Promise<import("./entities/letter-template.entity").LetterTemplate>;
    findAllTemplates(): Promise<import("./entities/letter-template.entity").LetterTemplate[]>;
    deleteTemplate(id: string): Promise<import("typeorm").DeleteResult>;
    addAttachment(id: string, file: Express.Multer.File): Promise<import("./entities/letter-attachment.entity").LetterAttachment>;
    getAttachments(id: string): Promise<import("./entities/letter-attachment.entity").LetterAttachment[]>;
    createRequest(createRequestDto: CreateAdministrativeRequestDto, req: any): Promise<import("./entities/administrative-request.entity").AdministrativeRequest>;
    findAllRequests(query: any, req: any): Promise<import("./entities/administrative-request.entity").AdministrativeRequest[]>;
    updateRequestStatus(id: string, updateStatusDto: UpdateAdministrativeRequestStatusDto): Promise<import("./entities/administrative-request.entity").AdministrativeRequest>;
}
