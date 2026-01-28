import { IsOptional, IsString, IsUrl, Length, Matches } from 'class-validator';

export class CreateUserDto {
  @IsOptional()
  @IsString()
  @Length(4, 24)
  @Matches(/^[a-zA-Z0-9_]+$/)
  username?: string;

  @IsOptional()
  @IsString()
  @Length(1, 40)
  displayName?: string;

  @IsOptional()
  @IsUrl()
  avatarUrl?: string;
}
