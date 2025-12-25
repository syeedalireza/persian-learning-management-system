import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { LetterWorkflow } from './letter-workflow.entity';
import { LetterAttachment } from './letter-attachment.entity';

export enum LetterType {
  INCOMING = 'INCOMING',
  OUTGOING = 'OUTGOING',
  INTERNAL = 'INTERNAL',
}

export enum LetterStatus {
  DRAFT = 'DRAFT',
  FINALIZED = 'FINALIZED', // Registered
  ARCHIVED = 'ARCHIVED',
}

export enum LetterPriority {
  NORMAL = 'NORMAL',
  URGENT = 'URGENT',
  IMMEDIATE = 'IMMEDIATE',
}

export enum LetterConfidentiality {
  NORMAL = 'NORMAL',
  CONFIDENTIAL = 'CONFIDENTIAL',
  SECRET = 'SECRET',
}

@Entity('letters')
export class Letter {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, nullable: true })
  indicatorNumber: string;

  @Column({ type: 'timestamp', nullable: true })
  indicatorDate: Date;

  @Column({
    type: 'enum',
    enum: LetterType,
    default: LetterType.INTERNAL,
  })
  type: LetterType;

  @Column()
  subject: string;

  @Column({ nullable: true })
  senderName: string;

  @Column({ nullable: true })
  receiverName: string;

  @Column({ type: 'text', nullable: true })
  body: string;

  @Column({
    type: 'enum',
    enum: LetterStatus,
    default: LetterStatus.DRAFT,
  })
  status: LetterStatus;

  @Column({
    type: 'enum',
    enum: LetterPriority,
    default: LetterPriority.NORMAL,
  })
  priority: LetterPriority;

  @Column({
    type: 'enum',
    enum: LetterConfidentiality,
    default: LetterConfidentiality.NORMAL,
  })
  confidentiality: LetterConfidentiality;

  @Column({ nullable: true })
  attachmentPath: string;

  @Column({ default: false })
  isOfficial: boolean;

  @Column({ nullable: true })
  headerType: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ nullable: true })
  createdById: string;

  @OneToMany(() => LetterWorkflow, (workflow) => workflow.letter)
  workflows: LetterWorkflow[];

  @OneToMany(() => LetterAttachment, (attachment) => attachment.letter, { cascade: true })
  attachments: LetterAttachment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
