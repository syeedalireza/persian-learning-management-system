import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Document } from './document.entity';

@Entity('archive_folders')
export class ArchiveFolder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @ManyToOne(() => ArchiveFolder, (folder) => folder.children, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentId' })
  parent: ArchiveFolder;

  @Column({ nullable: true })
  parentId: string;

  @OneToMany(() => ArchiveFolder, (folder) => folder.parent)
  children: ArchiveFolder[];

  @OneToMany(() => Document, (document) => document.folder)
  documents: Document[];
}


