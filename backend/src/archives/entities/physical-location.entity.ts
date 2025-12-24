import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Document } from './document.entity';

@Entity('physical_locations')
export class PhysicalLocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  cabinet: string;

  @Column()
  shelf: string;

  @Column()
  box: string;

  @OneToMany(() => Document, (document) => document.physicalLocation)
  documents: Document[];
}


