import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ChatMemberRole } from '../types/chat.types';

export class SetMemberRoleDto {
  @IsString()
  @IsUUID()
  @IsNotEmpty()
  chatId: string;

  @IsString()
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsEnum(ChatMemberRole)
  @IsNotEmpty()
  role: ChatMemberRole;
}
