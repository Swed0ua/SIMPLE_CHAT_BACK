import { Repository } from 'typeorm';
import { UserEntity } from './entries/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async getOrCreate(id: string, email: string | null): Promise<UserEntity> {
    await this.userRepo.upsert(
      {
        id,
        email,
        lastSeenAt: new Date(),
      },
      ['id'],
    );

    return await this.userRepo.findOneByOrFail({ id });
  }

  async updateMe(id: string, dto: CreateUserDto) {
    if (dto.displayName) {
      dto.displayName = dto.displayName.toLowerCase().trim();
    }

    try {
      await this.userRepo.update({ id }, dto);
      return await this.userRepo.findOneByOrFail({ id });
    } catch (e: any) {
      if (e?.code === '23505' || e?.driverError?.code === '23505') {
        throw new ConflictException('Username already exists');
      }
      throw e;
    }
  }

  async search(query: string): Promise<UserEntity[]> {
    return await this.userRepo
      .createQueryBuilder('u')
      .where('u.username ILIKE :q', { q: `%${query}%` })
      .orWhere('u.displayName ILIKE :q', { q: `%${query}%` })
      .limit(20)
      .getMany();
  }
}
