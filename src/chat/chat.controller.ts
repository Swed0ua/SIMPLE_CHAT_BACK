import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { SupabaseAuthGuard } from 'src/auth/supabase-auth.guard';
import { ChatService } from './chat.service';
import {
  CurrentUser,
  type CurrentUserPayload,
} from 'src/common/decorators/curent-user.decorator';
import { CreateDirectChatDto, CreateGroupChatDto } from './dto/create-chat.dto';
import { AddMemberDto } from './dto/add-member.dto';

@UseGuards(SupabaseAuthGuard)
@Controller('chats')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  getList(@CurrentUser() user: CurrentUserPayload) {
    return this.chatService.listForUser(user.id);
  }

  @Get(':id')
  get(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.chatService.getChatIfMember(id, user.id);
  }

  @Post('direct')
  createDirect(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateDirectChatDto,
  ) {
    return this.chatService.createDirectChat(user.id, dto.otherUserId);
  }

  @Post('group')
  createGroup(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateGroupChatDto,
  ) {
    return this.chatService.createGroup(user.id, dto.title, dto.memberIds);
  }

  @Post('members')
  addMembers(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: AddMemberDto,
  ) {
    return this.chatService.addMembers(user.id, dto.chatId, dto.userIds);
  }
}
