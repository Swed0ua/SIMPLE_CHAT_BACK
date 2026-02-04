import { IsOptional, IsString, Length } from 'class-validator';

export class SendMessageDto {
  @IsOptional()
  @IsString()
  @Length(1, 400)
  text?: string | null;
  // TODO: add attachments
}
