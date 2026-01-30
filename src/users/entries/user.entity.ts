import { ChatMembersEntity } from 'src/chat/entries/chat-members.entity';
import { MessageEntity } from 'src/messages/entries/message.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'text', nullable: true })
  email: string | null;

  @Index({ unique: true })
  @Column({ type: 'text', nullable: true })
  username: string | null;

  @Column({ type: 'text', default: 'new User' })
  displayName: string;

  @Column({ type: 'text', nullable: true })
  avatarUrl: string | null;

  @OneToMany(() => ChatMembersEntity, m => m.user)
  memberships: ChatMembersEntity[];

  @OneToMany(() => MessageEntity, m => m.sender)
  messages: MessageEntity[];

  @Column({ type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', nullable: false })
  updatedAt: Date;
}
