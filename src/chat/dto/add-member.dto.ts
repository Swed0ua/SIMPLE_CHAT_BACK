import { ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class AddMemberDto {
  @IsUUID()
  chatId: string;

  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  userIds: string[];
}
