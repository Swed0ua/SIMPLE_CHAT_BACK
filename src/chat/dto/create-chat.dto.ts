import {
  ArrayUnique,
  IsArray,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';

export class CreateDirectChatDto {
  @IsUUID()
  otherUserId: string;
}

export class CreateGroupChatDto {
  @IsString()
  @Length(1, 80)
  title: string;

  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  memberIds: string[];
}
