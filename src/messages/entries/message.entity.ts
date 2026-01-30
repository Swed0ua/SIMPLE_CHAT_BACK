import { ChatEntity } from 'src/chat/entries/chat.entity';
import { UserEntity } from 'src/users/entries/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('messages')
@Index(['chatId', 'createdAt', 'id'])
export class MessageEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @PrimaryColumn({ type: 'uuid' })
  chatId: string;

  @ManyToOne(() => ChatEntity, c => c.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chatId' })
  chat: ChatEntity;

  @Column({ type: 'uuid' })
  senderId: string;

  @ManyToOne(() => UserEntity, u => u.messages, { onDelete: 'CASCADE' })
  sender: UserEntity;

  @Column({ type: 'text', nullable: true })
  text?: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Index()
  @Column({ type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;

  // TODO: attachements
}
