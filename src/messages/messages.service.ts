import { InjectRepository } from '@nestjs/typeorm';
import { MessageEntity } from './entries/message.entity';
import { DataSource, Repository } from 'typeorm';
import { ChatEntity } from 'src/chat/entries/chat.entity';
import { ChatMembersEntity } from 'src/chat/entries/chat-members.entity';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ChatMembershipService } from 'src/chat/chat-membership.service';
import {
  MESSAGES_LIMIT_DEFAULT,
  MESSAGES_LIMIT_MAX,
  MESSAGES_LIMIT_MIN,
} from './dto/get-messages.dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(MessageEntity)
    private readonly messagesRepo: Repository<MessageEntity>,
    @InjectRepository(ChatEntity)
    private readonly chatsRepo: Repository<ChatEntity>,
    @InjectRepository(ChatMembersEntity)
    private readonly membersRepo: Repository<ChatMembersEntity>,
    private readonly chatMembershipService: ChatMembershipService,
    private readonly dataSource: DataSource,
  ) {}

  private async _assertMember(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    return this.chatMembershipService.assertChatMember(chatId, userId);
  }

  private async _assertAdmin(
    chatId: string,
    userId: string,
  ): Promise<ChatMembersEntity> {
    return this.chatMembershipService.assertChatAdmin(chatId, userId);
  }

  async sendMessage(
    currentUserId: string,
    chatId: string,
    text?: string | null,
  ): Promise<MessageEntity> {
    const cleanedText = text?.trim();

    if (!cleanedText) {
      // TODO: For MVP it's ok, later we can add a file upload feature
      throw new BadRequestException('Text is required');
    }

    return this.dataSource.transaction(async em => {
      const messageRepo = em.getRepository(MessageEntity);
      const chatRepo = em.getRepository(ChatEntity);

      const member = await this._assertMember(chatId, currentUserId);
      if (!member) {
        throw new ForbiddenException('Not a member of this chat');
      }

      const chat = await chatRepo.findOne({ where: { id: chatId } });
      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const msg = await messageRepo.save(
        messageRepo.create({
          chatId,
          senderId: currentUserId,
          text: cleanedText,
        }),
      );

      await chatRepo.update(
        { id: chatId },
        {
          lastMessageId: msg.id,
          lastMessageAt: msg.createdAt,
        },
      );
      return msg;
    });
  }

  async getMessages(
    currentUserId: string,
    chatId: string,
    beforeId?: string,
    beforeCreatedAt?: string,
    limit: number = MESSAGES_LIMIT_DEFAULT,
  ) {
    await this._assertMember(chatId, currentUserId);

    const take = Math.min(
      Math.max(limit, MESSAGES_LIMIT_MIN),
      MESSAGES_LIMIT_MAX,
    );

    const q = this.messagesRepo
      .createQueryBuilder('m')
      .where('m.chatId = :chatId', { chatId })
      .andWhere('m.deletedAt IS NULL')
      .orderBy('m.createdAt', 'DESC')
      .addOrderBy('m.id', 'DESC')
      .limit(take);

    if (beforeId && beforeCreatedAt) {
      q.andWhere('(m.createdAt, m.id) < (:beforeCreatedAt, :beforeId)', {
        beforeCreatedAt: new Date(beforeCreatedAt),
        beforeId,
      });
    }

    return q.getMany();
  }
}
