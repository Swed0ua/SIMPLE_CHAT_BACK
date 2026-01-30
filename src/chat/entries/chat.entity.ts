import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { ChatType } from '../types/chat.types';
import { UserEntity } from 'src/users/entries/user.entity';
import { ChatMembersEntity } from './chat-members.entity';
import { MessageEntity } from 'src/messages/entries/message.entity';

@Entity('chats')
export class ChatEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: ChatType })
  type: ChatType;

  @Column({ type: 'text', nullable: true })
  title?: string | null;

  @Column({ type: 'uuid', nullable: true })
  createdById?: string | null;

  @ManyToOne(() => UserEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy?: UserEntity | null;

  @Column({ type: 'uuid', nullable: true })
  lastMessageId?: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  lastMessageAt?: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => ChatMembersEntity, m => m.chat)
  members: ChatMembersEntity[];

  @OneToMany(() => MessageEntity, m => m.chat)
  messages: MessageEntity[];
}
