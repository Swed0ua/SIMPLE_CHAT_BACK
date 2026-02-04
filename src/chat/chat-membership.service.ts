import { InjectRepository } from '@nestjs/typeorm';
import { ChatMembersEntity } from './entries/chat-members.entity';
import { Repository } from 'typeorm';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { ChatMemberRole } from './types/chat.types';

@Injectable()
export class ChatMembershipService {
  constructor(
    @InjectRepository(ChatMembersEntity)
    private readonly membersRepo: Repository<ChatMembersEntity>,
  ) {}

  async assertChatMember(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    const m = await this.membersRepo.findOne({ where: { chatId, userId } });
    if (!m) {
      throw new ForbiddenException('Not a member of this chat');
    }
    return m;
  }

  async assertChatAdmin(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    const m = await this.assertChatMember(chatId, userId);
    if (m.role !== ChatMemberRole.ADMIN) {
      throw new ForbiddenException('Admin access required');
    }
    return m;
  }
}
