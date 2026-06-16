import { BaseEntity } from '../../common/base/base.entity';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SellerVerificationStatus } from './seller-verification-status.enum';

@Entity()
export class Seller extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;
  @Column({ type: 'varchar', length: 200, nullable: true })
  location?: string;
  /** Region / department the farm operates in (e.g. "Cochabamba"). */
  @Column({ type: 'varchar', length: 120, nullable: true })
  region?: string | null;
  /** Long-form "Nuestra historia" copy shown on the producer profile. */
  @Column({ type: 'text', nullable: true })
  story?: string | null;
  /** Growing practices ("prácticas de cultivo"), e.g. ["Sin agroquímicos"]. */
  @Column({ type: 'varchar', length: 120, array: true, nullable: true })
  practices?: string[] | null;
  /** Free-form descriptive tags, e.g. ["Orgánico", "Familiar"]. */
  @Column({ type: 'varchar', length: 60, array: true, nullable: true })
  tags?: string[] | null;
  /** Year the farm was founded ("desde YYYY"). */
  @Column({ type: 'int', nullable: true })
  since?: number | null;
  /** Admin verification state. New producers start PENDING. */
  @Column({
    type: 'enum',
    enum: SellerVerificationStatus,
    enumName: 'seller_verification_status_enum',
    default: SellerVerificationStatus.PENDING,
  })
  verificationStatus: SellerVerificationStatus;
  /** When the producer was approved (set on transition to VERIFIED). */
  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt?: Date | null;
  @OneToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;
  @Column({ type: 'uuid', nullable: true })
  userId?: string;
  @Column({ type: 'jsonb', nullable: true })
  coords?: {
    lat: number;
    lng: number;
  };
}
