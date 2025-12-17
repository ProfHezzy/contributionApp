import { Entity, Column, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

@Entity('profiles')
export class Profile extends BaseEntity {
    @Column({ name: 'user_id' })
    userId: string;

    @OneToOne(() => User, (user) => user.profile)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ name: 'first_name', nullable: true })
    firstName?: string;

    @Column({ name: 'last_name', nullable: true })
    lastName?: string;

    @Column({ name: 'avatar_url', nullable: true })
    avatarUrl?: string;

    @Column({ name: 'date_of_birth', type: 'date', nullable: true })
    dateOfBirth?: Date;

    @Column({ nullable: true })
    country?: string;

    @Column({ type: 'json', nullable: true })
    preferences?: Record<string, any>;
}
