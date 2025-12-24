import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('archives')
export class Archive {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ nullable: true, type: 'text' })
    description: string;

    @Column()
    fileUrl: string;

    @Column({ nullable: true })
    fileKey: string; // For deletion from object storage

    @Column()
    mimeType: string;

    @Column()
    size: number;

    @Column()
    category: string;

    @Column()
    originalName: string;

    @ManyToOne(() => User, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'uploadedById' })
    uploadedBy: User;

    @Column({ nullable: true })
    uploadedById: string;

    @CreateDateColumn()
    createdAt: Date;
}

