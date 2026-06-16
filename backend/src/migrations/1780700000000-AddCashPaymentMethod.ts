import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCashPaymentMethod1780700000000 implements MigrationInterface {
  name = 'AddCashPaymentMethod1780700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Postgres can add a value to an existing enum but not remove one; the
    // down migration is therefore a no-op (the 'cash' value simply lingers).
    await queryRunner.query(
      `ALTER TYPE "public"."payment_method_enum" ADD VALUE IF NOT EXISTS 'cash'`,
    );
  }

  public async down(): Promise<void> {
    // Removing an enum value is not supported by Postgres without recreating
    // the type; left intentionally empty.
  }
}
