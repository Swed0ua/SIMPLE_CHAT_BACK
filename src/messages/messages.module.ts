import { TypeOrmModule } from '@nestjs/typeorm';
import { MessageEntity } from './entries/message.entity';
import { Module } from '@nestjs/common';

@Module({
  imports: [TypeOrmModule.forFeature([MessageEntity])],
  controllers: [],
  providers: [],
  exports: [],
})
export class MessagesModule {}
