import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSellerProfileFields1780800000000 implements MigrationInterface {
  name = 'AddSellerProfileFields1780800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "seller" ADD "region" character varying(120)`,
    );
    await queryRunner.query(`ALTER TABLE "seller" ADD "story" text`);
    await queryRunner.query(
      `ALTER TABLE "seller" ADD "practices" character varying(120) array`,
    );
    await queryRunner.query(
      `ALTER TABLE "seller" ADD "tags" character varying(60) array`,
    );
    await queryRunner.query(`ALTER TABLE "seller" ADD "since" integer`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "seller" DROP COLUMN "since"`);
    await queryRunner.query(`ALTER TABLE "seller" DROP COLUMN "tags"`);
    await queryRunner.query(`ALTER TABLE "seller" DROP COLUMN "practices"`);
    await queryRunner.query(`ALTER TABLE "seller" DROP COLUMN "story"`);
    await queryRunner.query(`ALTER TABLE "seller" DROP COLUMN "region"`);
  }
}
