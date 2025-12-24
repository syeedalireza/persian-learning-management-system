import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Letter } from './letter.entity';
import { User } from '../../users/entities/user.entity';

export enum WorkflowActionType {
  ACTION = 'ACTION', // For action
  INFO = 'INFO',     // For information
  SIGN = 'SIGN',     // For signature
}

@Entity('letter_workflows')
export class LetterWorkflow {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Letter, (letter) => letter.workflows, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'letterId' })
  letter: Letter;

  @Column()
  letterId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'senderUserId' })
  senderUser: User;

  @Column({ nullable: true })
  senderUserId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'receiverUserId' })
  receiverUser: User;

  @Column({ nullable: true })
  receiverUserId: string;

  @Column({
    type: 'enum',
    enum: WorkflowActionType,
    default: WorkflowActionType.ACTION,
  })
  actionType: WorkflowActionType;

  @Column({ nullable: true, type: 'text' })
  paraph: string;

  @CreateDateColumn()
  sentAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  viewedAt: Date;

  @Column({ type: 'text', nullable: true })
  actionReport: string;
}


