import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductSeasonFeatured1780600000000
  implements MigrationInterface
{
  name = 'AddProductSeasonFeatured1780600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "product" ADD "season" character varying(60)`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "featured" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "featured"`);
    await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "season"`);
  }
}
