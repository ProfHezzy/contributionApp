import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { User } from './user.entity';

export enum MessageType {
    TEXT = 'text',
    IMAGE = 'image',
    FILE = 'file',
    SYSTEM = 'system',
}

@Entity('messages')
export class Message extends BaseEntity {
    @Column({ name: 'group_id' })
    @Index()
    groupId: string;

    @ManyToOne(() => Group, (group) => group.messages)
    @JoinColumn({ name: 'group_id' })
    group: Group;

    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ type: 'text' })
    content: string;

    @Column({
        type: 'enum',
        enum: MessageType,
        default: MessageType.TEXT,
    })
    type: MessageType;

    @Column({ type: 'json', nullable: true })
    attachments?: Record<string, any>[];

    @Column({ name: 'is_edited', default: false })
    isEdited: boolean;

    @Column({ name: 'edited_at', type: 'timestamp', nullable: true })
    editedAt?: Date;

    @Column({ name: 'reply_to_id', nullable: true })
    replyToId?: string;

    @ManyToOne(() => Message)
    @JoinColumn({ name: 'reply_to_id' })
    replyTo?: Message;
}
