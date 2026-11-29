import { type Db } from './db';

export interface PaymentLookupInput {
  plateKey: string;
  at: number;
  ref?: string;
  areaNumber?: string;
  parkingZone?: string;
  meterId?: string;
}

export interface ProviderSession {
  source: string;
  sourceRef: string;
  paidFrom: number;
  paidTo: number;
}

export interface PaymentProvider {
  readonly id: string;
  lookup(input: PaymentLookupInput): Promise<ProviderSession | null>;
}

/** Test-only sessions live in PostgreSQL and are never enabled unless explicitly configured. */
export function createTestPaymentProvider(db: Db): PaymentProvider {
  return {
    id: 'test',
    async lookup(input) {
      const at = new Date(input.at);
      const ref = input.ref ?? input.areaNumber ?? input.parkingZone ?? input.meterId;
      const row = (
        await db.query<{ source: string; source_ref: string; paid_from: Date; paid_to: Date }>(
          `select source, source_ref, paid_from, paid_to from paid_sessions where plate_key = $1 and paid_from <= $2 ${ref ? 'and (source_ref = $3 or source_ref = \'\')' : ''}
           order by (paid_to >= $2) desc, paid_to desc limit 1`,
          ref ? [input.plateKey, at, ref] : [input.plateKey, at],
        )
      ).rows[0];
      return row ? {
        source: row.source,
        sourceRef: row.source_ref,
        paidFrom: row.paid_from.getTime(),
        paidTo: row.paid_to.getTime(),
      } : null;
    },
  };
}
