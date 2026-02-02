import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1769803853947 implements MigrationInterface {
  name = 'Init1769803853947';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "chats" ALTER COLUMN "createdAt" SET DEFAULT now()`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "chats" ALTER COLUMN "createdAt" DROP DEFAULT`,
    );
  }
}
