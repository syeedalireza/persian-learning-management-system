import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('school_settings')
export class SchoolSettings {
    @PrimaryColumn()
    key: string;

    @Column()
    value: string;

    @Column({ nullable: true })
    description: string;

    @UpdateDateColumn()
    updatedAt: Date;
}

