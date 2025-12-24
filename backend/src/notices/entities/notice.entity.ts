import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum NoticeType {
  BANNER = 'banner',
  ANNOUNCEMENT = 'announcement',
}

@Entity('notices')
export class Notice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'enum', enum: NoticeType, default: NoticeType.ANNOUNCEMENT })
  type: NoticeType;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ default: true })
  isVisible: boolean;

  @Column({ default: 0 })
  priority: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'authorId' })
  author: User;

  @Column({ nullable: true })
  authorId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

