import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { SupabaseAuthGuard } from 'src/auth/supabase-auth.guard';
import {
  CurrentUser,
  CurrentUserPayload,
} from 'src/common/decorators/curent-user.decorator';
import { UserEntry } from './entries/user.entry';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(SupabaseAuthGuard)
  @Get('me')
  async getMe(@CurrentUser() user: CurrentUserPayload): Promise<UserEntry> {
    return await this.userService.getOrCreate(user.id, user.email);
  }

  @Get('test')
  async getMeTest() {
    return await this.userService.getOrCreate('123', 'test@gmaul.com');
  }

  @Get('search')
  async searchUsers(@Query('q') q: string): Promise<UserEntry[]> {
    return await this.userService.search(q);
  }
}
