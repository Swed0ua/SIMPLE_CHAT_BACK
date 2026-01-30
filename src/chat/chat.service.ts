import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ChatEntity } from './entries/chat.entity';
import { ChatMembersEntity } from './entries/chat-members.entity';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ChatMemberRole, ChatType } from './types/chat.types';

export class ChatService {
  constructor(
    @InjectRepository(ChatEntity)
    private readonly chatsRepo: Repository<ChatEntity>,
    @InjectRepository(ChatMembersEntity)
    private readonly membersRepo: Repository<ChatMembersEntity>,
    private readonly dataSource: DataSource,
  ) {}

  private async _assertChatMember(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    const m = await this.membersRepo.findOne({ where: { chatId, userId } });
    if (!m) {
      throw new ForbiddenException('Not a member of this chat');
    }
    return m;
  }

  private async _assertChatAdmin(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    const m = await this._assertChatMember(chatId, userId);
    if (m.role !== ChatMemberRole.ADMIN) {
      throw new ForbiddenException('Admin access required');
    }
    return m;
  }

  async listForUser(currentUserId: string): Promise<ChatEntity[]> {
    return this.chatsRepo
      .createQueryBuilder('c')
      .innerJoin(
        ChatMembersEntity,
        'cm',
        'cm.chatId = c.id AND cm.userId = :currentUserId',
        { currentUserId },
      )
      .orderBy('c.lastMessageAt', 'DESC', 'NULLS LAST')
      .addOrderBy('c.createdAt', 'DESC')
      .getMany();
  }

  async getChatIfMember(
    chatId: string,
    currentUserId: string,
  ): Promise<ChatEntity> {
    await this._assertChatMember(chatId, currentUserId);

    const chat = await this.chatsRepo.findOne({ where: { id: chatId } });
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    return chat;
  }

  /**
   * TODO: !!!
   * NOTE: Without a uniqueness constraint, there is still a small race possibility
   * if two requests create the same direct chat at the same time.
   * For MVP it's usually acceptable; later you can add a deterministic key.
   */
  async createDirectChat(
    currentUserId: string,
    otherUserId: string,
  ): Promise<ChatEntity> {
    if (currentUserId === otherUserId) {
      throw new BadRequestException('Cannot create a chat with yourself');
    }

    const existing = await this.chatsRepo
      .createQueryBuilder('c')
      .where('c.type = :type', { type: ChatType.DIRECT })
      .andWhere(
        `
        EXISTS (
          SELECT 1 FROM chat_members cm1 
          WHERE "cm1"."chatId" = c.id AND "cm1"."userId" = :u1
        )
        AND EXISTS(
          SELECT 1 FROM chat_members cm2 
          WHERE "cm2"."chatId" = c.id AND "cm2"."userId" = :u2
        )
        `,
        { u1: currentUserId, u2: otherUserId },
      )
      .getOne();

    if (existing) return existing;

    return this.dataSource.transaction(async em => {
      const chatRepo = em.getRepository(ChatEntity);
      const memberRepo = em.getRepository(ChatMembersEntity);

      const chat = await chatRepo.save(
        chatRepo.create({
          type: ChatType.DIRECT,
          createdById: currentUserId,
        }),
      );

      await memberRepo.insert([
        { chatId: chat.id, userId: currentUserId, role: ChatMemberRole.MEMBER },
        { chatId: chat.id, userId: otherUserId, role: ChatMemberRole.MEMBER },
      ]);

      return chat;
    });
  }

  // TODO: Implement crate Group Chat func

  // TODO: Implement addMember func

  // TODO: Implement removeMember func

  // TODO: Implement setMemberRole func

  // TODO: Implement leave func
}
