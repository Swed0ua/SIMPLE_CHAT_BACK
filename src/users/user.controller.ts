import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { SupabaseAuthGuard } from 'src/auth/supabase-auth.guard';
import { CurrentUser } from 'src/common/decorators/curent-user.decorator';
import type { CurrentUserPayload } from 'src/common/decorators/curent-user.decorator';
import { UserEntity } from './entries/user.entity';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(SupabaseAuthGuard)
  @Get('me')
  async getMe(@CurrentUser() user: CurrentUserPayload): Promise<UserEntity> {
    return await this.userService.getOrCreate(user.id, user.email);
  }

  @UseGuards(SupabaseAuthGuard)
  @Get('search')
  async searchUsers(@Query('q') q: string): Promise<UserEntity[]> {
    return await this.userService.search(q);
  }
}
