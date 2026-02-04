import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

// Constants
export const MESSAGES_LIMIT_MIN: number = 1;
export const MESSAGES_LIMIT_MAX: number = 100;
export const MESSAGES_LIMIT_DEFAULT: number = 20;

export class GetMessagesDto {
  @IsOptional()
  @IsString()
  @IsUUID()
  beforeId?: string;

  @IsOptional()
  @IsString()
  @IsDateString()
  beforeCreatedAt?: string;

  @IsOptional()
  @IsNumber()
  @Min(MESSAGES_LIMIT_MIN)
  @Max(MESSAGES_LIMIT_MAX)
  limit?: number;
}
