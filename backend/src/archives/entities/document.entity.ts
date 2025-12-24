import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ArchiveFolder } from './archive-folder.entity';
import { PhysicalLocation } from './physical-location.entity';

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  filePath: string;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'ownerUserId' })
  ownerUser: User;

  @Column({ nullable: true })
  ownerUserId: string;

  @ManyToOne(() => ArchiveFolder, (folder) => folder.documents, { nullable: true })
  @JoinColumn({ name: 'folderId' })
  folder: ArchiveFolder;

  @Column({ nullable: true })
  folderId: string;

  @ManyToOne(() => PhysicalLocation, (location) => location.documents, { nullable: true })
  @JoinColumn({ name: 'physicalLocationId' })
  physicalLocation: PhysicalLocation;

  @Column({ nullable: true })
  physicalLocationId: string;

  @CreateDateColumn()
  createdAt: Date;
}


