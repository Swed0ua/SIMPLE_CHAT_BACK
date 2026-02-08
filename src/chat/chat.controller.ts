import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SupabaseAuthGuard } from 'src/auth/supabase-auth.guard';
import { ChatService } from './chat.service';
import {
  CurrentUser,
  type CurrentUserPayload,
} from 'src/common/decorators/curent-user.decorator';
import { CreateDirectChatDto, CreateGroupChatDto } from './dto/create-chat.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { SetMemberRoleDto } from './dto/set-member-role.dto';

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

  @Get('room/:id/members')
  getRoomMembers(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') roomId: string,
  ) {
    return this.chatService.getRoomMembers(user.id, roomId);
  }

  @Post('members')
  addMembersToRoom(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: AddMemberDto,
  ) {
    return this.chatService.addMembers(user.id, dto.chatId, dto.userIds);
  }

  @Patch('member/role')
  setMemberRoleInRoom(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: SetMemberRoleDto,
  ) {
    return this.chatService.setMemberRole(
      user.id,
      dto.chatId,
      dto.userId,
      dto.role,
    );
  }

  @Delete(':chatId/member/:userId')
  removeMemberFromRoom(
    @CurrentUser() user: CurrentUserPayload,
    @Param('chatId') chatId: string,
    @Param('userId') userId: string,
  ) {
    return this.chatService.removeMember(user.id, chatId, userId);
  }

  @Delete(':id/leave')
  leaveFromRoom(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    return this.chatService.leave(user.id, id);
  }
}
