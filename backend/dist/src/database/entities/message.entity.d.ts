import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { User } from './user.entity';
export declare enum MessageType {
    TEXT = "text",
    IMAGE = "image",
    FILE = "file",
    SYSTEM = "system"
}
export declare class Message extends BaseEntity {
    groupId: string;
    group: Group;
    userId: string;
    user: User;
    content: string;
    type: MessageType;
    attachments?: Record<string, any>[];
    isEdited: boolean;
    editedAt?: Date;
    replyToId?: string;
    replyTo?: Message;
}
