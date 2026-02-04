import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatEntity } from './entries/chat.entity';
import { ChatService } from './chat.service';
import { ChatMembersEntity } from './entries/chat-members.entity';
import { AuthModule } from 'src/auth/auth.module';
import { ChatMembershipService } from './chat-membership.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatEntity, ChatMembersEntity]),
    AuthModule,
  ],
  controllers: [ChatController],
  providers: [ChatService, ChatMembershipService],
  exports: [ChatService, ChatMembershipService],
})
export class ChatModule {}
