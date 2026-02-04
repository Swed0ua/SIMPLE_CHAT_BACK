import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import {
  CurrentUser,
  type CurrentUserPayload,
} from 'src/common/decorators/curent-user.decorator';
import { GetMessagesDto } from './dto/get-messages.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { SupabaseAuthGuard } from 'src/auth/supabase-auth.guard';

@UseGuards(SupabaseAuthGuard)
@Controller('chats/:chatId/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}
  @Get()
  getMessages(
    @CurrentUser() user: CurrentUserPayload,
    @Param('chatId') chatId: string,
    @Query() dto: GetMessagesDto,
  ) {
    return this.messagesService.getMessages(
      user.id,
      chatId,
      dto.beforeId,
      dto.beforeCreatedAt,
      dto.limit,
    );
  }

  @Post()
  sendMessage(
    @CurrentUser() user: CurrentUserPayload,
    @Param('chatId') chatId: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendMessage(user.id, chatId, dto.text);
  }
}
