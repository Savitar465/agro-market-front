import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSellerVerification1780900000000 implements MigrationInterface {
  name = 'AddSellerVerification1780900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."seller_verification_status_enum" AS ENUM('PENDING', 'VERIFIED', 'REJECTED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "seller" ADD "verificationStatus" "public"."seller_verification_status_enum" NOT NULL DEFAULT 'PENDING'`,
    );
    await queryRunner.query(
      `ALTER TABLE "seller" ADD "verifiedAt" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "seller" DROP COLUMN "verifiedAt"`);
    await queryRunner.query(
      `ALTER TABLE "seller" DROP COLUMN "verificationStatus"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."seller_verification_status_enum"`,
    );
  }
}
