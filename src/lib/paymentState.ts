import { effectivePayment } from './offence';
import type { PaymentCheck, PaymentLookupSnapshot, PaymentSource } from './types';

export const PAYMENT_API_OFFLINE_MESSAGE = 'PAYMENT API OFFLINE · MANUAL PAYMENT CHECK REQUIRED';

const providerSource = (provider: string): PaymentSource =>
  provider === 'easypark' || provider === 'paystay' ? provider : 'other';

export function paymentCheckFromLookup(result: PaymentLookupSnapshot, checkedBy = 'AUTOMATIC'): PaymentCheck | null {
  if (result.status !== 'paid' && result.status !== 'not_found') return null;
  const source = result.source ?? providerSource(result.provider);
  return {
    status: result.status === 'paid' ? 'paid' : 'not_found',
    source,
    ...(result.sourceRef ? { sourceRef: result.sourceRef } : {}),
    ...(result.paidFrom !== undefined ? { paidFrom: result.paidFrom } : {}),
    ...(result.paidTo !== undefined ? { paidTo: result.paidTo } : {}),
    checkedAt: result.checkedAt,
    checkedBy,
    lookup: result,
  };
}

export function lookupAgreesWithManual(
  lookup: PaymentLookupSnapshot | undefined,
  manual: Pick<PaymentCheck, 'status' | 'paidTo'>,
): boolean {
  if (!lookup || (lookup.status !== 'paid' && lookup.status !== 'not_found')) return true;
  if ((lookup.status === 'paid') !== (manual.status === 'paid')) return false;
  return lookup.status !== 'paid' || lookup.paidTo === undefined || lookup.paidTo === manual.paidTo;
}

export function effectiveLookupPayment(check: PaymentCheck, scanAt: number) {
  return effectivePayment(check, scanAt);
}
