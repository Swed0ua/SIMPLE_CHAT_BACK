import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { ChatEntity } from './chat.entity';
import { UserEntity } from 'src/users/entries/user.entity';
import { ChatMemberRole } from '../types/chat.types';

@Entity('chat_members')
@Index(['userId', 'chatId'])
export class ChatMembersEntity {
  @PrimaryColumn({ type: 'uuid' })
  chatId: string;

  @PrimaryColumn({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => ChatEntity, chat => chat.members, { onDelete: 'CASCADE' })
  chat: ChatEntity;

  @ManyToOne(() => UserEntity, u => u.memberships, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({
    type: 'enum',
    enum: ChatMemberRole,
    default: ChatMemberRole.MEMBER,
  })
  role: ChatMemberRole;

  @CreateDateColumn({ type: 'timestamptz' })
  joinedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  lastReadMessageId?: string | null;
}
