import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderEta1781100000000 implements MigrationInterface {
  name = 'AddOrderEta1781100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order" ADD "estimatedDeliveryAt" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "estimatedDeliveryAt"`,
    );
  }
}
