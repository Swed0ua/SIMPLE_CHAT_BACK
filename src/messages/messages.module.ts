import { TypeOrmModule } from '@nestjs/typeorm';
import { MessageEntity } from './entries/message.entity';
import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { ChatEntity } from 'src/chat/entries/chat.entity';
import { AuthModule } from 'src/auth/auth.module';
import { ChatMembersEntity } from 'src/chat/entries/chat-members.entity';
import { ChatModule } from 'src/chat/chat.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([MessageEntity, ChatEntity, ChatMembersEntity]),
    AuthModule,
    ChatModule,
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService],
})
export class MessagesModule {}
