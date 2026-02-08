import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ChatEntity } from './entries/chat.entity';
import { ChatMembersEntity } from './entries/chat-members.entity';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AddMemberResponse,
  AddMemberStatus,
  ChatMemberRole,
  ChatType,
} from './types/chat.types';
import { ChatMembershipService } from './chat-membership.service';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatEntity)
    private readonly chatsRepo: Repository<ChatEntity>,
    @InjectRepository(ChatMembersEntity)
    private readonly membersRepo: Repository<ChatMembersEntity>,
    private readonly chatMembershipService: ChatMembershipService,
    private readonly dataSource: DataSource,
  ) {}

  private async _assertChatMember(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    return this.chatMembershipService.assertChatMember(chatId, userId);
  }

  private async _assertChatAdmin(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    return this.chatMembershipService.assertChatAdmin(chatId, userId);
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

  async createGroup(
    currentUserId: string,
    title: string,
    memberIds: string[] = [],
  ): Promise<ChatEntity> {
    const uniqIds = Array.from(new Set(memberIds)).filter(
      id => id !== currentUserId,
    );
    const cleanTitle = (title ?? '').trim();
    if (!cleanTitle) new BadRequestException('Title is required');

    const allMemberIds = [currentUserId, ...uniqIds];

    return await this.dataSource.transaction(async em => {
      const chatRepo = em.getRepository(ChatEntity);
      const memberRepo = em.getRepository(ChatMembersEntity);

      const chat = await chatRepo.save(
        chatRepo.create({
          type: ChatType.GROUP,
          title: cleanTitle,
          createdById: currentUserId,
        }),
      );

      await memberRepo.insert(
        allMemberIds.map(uid => {
          return {
            chatId: chat.id,
            userId: uid,
            role:
              uid === currentUserId
                ? ChatMemberRole.ADMIN
                : ChatMemberRole.MEMBER,
          };
        }),
      );

      return chat;
    });
  }

  async getRoomMembers(
    currentUserId: string,
    roomId: string,
  ): Promise<ChatMembersEntity[]> {
    // TODO: Implement check if the user is a member of the room when room is secret
    // And possibly check if the room not Direct
    // await this._assertChatMember(roomId, currentUserId);
    return this.membersRepo.find({ where: { chatId: roomId } });
  }

  async addMembers(
    currentUserId: string,
    chatId: string,
    userIdsToAdd: string[],
  ): Promise<AddMemberResponse> {
    const response: AddMemberResponse = {};
    const chat = await this.chatsRepo.findOne({ where: { id: chatId } });
    if (!chat) throw new NotFoundException('Chat not found');

    if (chat.type !== ChatType.GROUP)
      throw new BadRequestException('Only group chats can be updated');
    await this._assertChatAdmin(chatId, currentUserId);

    const uniqIds: string[] = Array.from(new Set(userIdsToAdd))
      .map(id => (id ?? '').trim())
      .filter(id => id && id !== currentUserId && id !== '');

    if (uniqIds.length === 0)
      throw new BadRequestException('No valid user IDs to add');

    await this.dataSource.transaction(async em => {
      const memberRepo = em.getRepository(ChatMembersEntity);
      const toInsert: ChatMembersEntity[] = [];

      const existings = await memberRepo.find({
        where: { chatId, userId: In(uniqIds) },
      });

      const existingMap = new Map(existings.map(e => [e.userId, e]));

      for (const uid of uniqIds) {
        if (existingMap.has(uid)) {
          response[uid] = {
            status: AddMemberStatus.EXISTING,
            role: existingMap.get(uid)?.role ?? null,
          };
        } else {
          const roleToAssign = ChatMemberRole.MEMBER;
          toInsert.push(
            memberRepo.create({
              chatId,
              userId: uid,
              role: roleToAssign,
            }),
          );
          response[uid] = {
            status: AddMemberStatus.ADDED,
            role: roleToAssign,
          };
        }
      }
      if (toInsert.length > 0) {
        // INFO: This avoid the error duplicate key if user is already a member
        await memberRepo
          .createQueryBuilder()
          .insert()
          .into(ChatMembersEntity)
          .values(toInsert)
          .orIgnore()
          .execute();
      }
    });
    return response;
  }

  async removeMember(
    currentUserId: string,
    chatId: string,
    userIdToRemove: string,
  ) {
    if (currentUserId === userIdToRemove)
      throw new BadRequestException('Cannot remove yourself from the chat');

    const chat = await this.chatsRepo.findOne({ where: { id: chatId } });
    if (!chat) throw new NotFoundException('Chat not found');

    if (chat.type !== ChatType.GROUP)
      throw new BadRequestException('Only group chats can be updated');
    await this._assertChatAdmin(chatId, currentUserId);

    await this.membersRepo.delete({ chatId, userId: userIdToRemove });
    return { ok: true };
  }

  async setMemberRole(
    currentUserId: string,
    chatId: string,
    userId: string,
    role: ChatMemberRole,
  ): Promise<ChatMembersEntity> {
    const chat = await this.chatsRepo.findOne({ where: { id: chatId } });
    if (!chat) throw new NotFoundException('Chat not found');

    if (chat.type !== ChatType.GROUP)
      throw new BadRequestException('Only group chats can be updated');

    await this._assertChatAdmin(chatId, currentUserId);

    const member = await this.membersRepo.findOne({
      where: { chatId, userId },
    });
    if (!member) throw new NotFoundException('Member not found');

    member.role = role;
    return this.membersRepo.save(member);
  }

  async leave(currentUserId: string, chatId: string): Promise<{ ok: boolean }> {
    await this._assertChatMember(chatId, currentUserId);
    const chat = await this.chatsRepo.findOneByOrFail({ id: chatId });
    if (chat.type === ChatType.DIRECT) {
      throw new BadRequestException('Cannot leave a direct chat');
    }
    await this.membersRepo.delete({ chatId, userId: currentUserId });
    return { ok: true };
  }
}
