/**
 * `ExpenseReceiptSession` — oturum sözleşmesi.
 *
 * Gövde ortaktır (`session/document-session.ts`) ve e-MM/e-SMM oturumlarında
 * sınanır. Burada yalnız pusulaya özgü olanlar ölçülür: isteğe bağlı alt
 * nesneler, tür değişimi, iki doğrulama aşaması ve kimlik seçicisi.
 */

import { describe, it, expect } from 'vitest';
import {
  ExpenseReceiptSession,
  ExpenseReceiptSessionPaths as Paths,
  EXPENSE_RECEIPT_READ_ONLY_PATHS,
} from '../../src/documents/expense-receipt';
import type { ExpenseReceiptPathErrorPayload } from '../../src/documents/expense-receipt';
import type { SimpleExpenseReceiptInput } from '../../src/documents/expense-receipt/simple-input';
import { EXPENSE_RECEIPT_SCENARIOS } from './scenarios';

const seed = (name: string): SimpleExpenseReceiptInput => {
  const scenario = EXPENSE_RECEIPT_SCENARIOS.find(s => s.slug.startsWith(name));
  if (!scenario) throw new Error(`senaryo yok: ${name}`);
  return structuredClone(scenario.input);
};

const open = (input?: SimpleExpenseReceiptInput) => {
  const session = new ExpenseReceiptSession(input ? { initialInput: input } : undefined);
  const pathErrors: ExpenseReceiptPathErrorPayload[] = [];
  session.on('path-error', e => pathErrors.push(e));
  return { session, pathErrors };
};

const codes = (session: ExpenseReceiptSession) => session.validate().map(w => w.code);

describe('ExpenseReceiptSession', () => {
  it('boş oturum SATIS ile açılır ve document-dışı aşamada onay istemez', () => {
    const { session } = open();
    expect(session.input.type).toBe('SATIS');
    expect(codes(session)).not.toContain('EXPENSE_RECEIPT_APPROVAL_REQUIRED');

    const withoutApproval = seed('a-');
    delete withoutApproval.approval;
    delete withoutApproval.documentNumber;
    expect(codes(open(withoutApproval).session)).toEqual([]);
  });

  it('buildXml önizlemede onaysız üretir, doğrulama istenince document aşamasıyla reddeder', () => {
    const input = seed('a-');
    delete input.approval;
    const { session } = open(input);
    expect(session.buildXml()).not.toContain('SMS_PROVIDER');
    expect(() => session.buildXml({ validationLevel: 'strict' })).toThrow(/onay/i);
  });

  it('returnedBy.name tanımsız nesnede yazılınca nesne oluşur', () => {
    const { session, pathErrors } = open(seed('c-'));
    session.unset('returnedBy');
    session.unset('cargo');
    session.unset('approval');
    session.unset('returnReference');

    session.update(Paths.returnedByName, 'Ali Deneme');
    session.update(Paths.cargoTaxId, '1111111111');
    session.update(Paths.approvalCode, '915027');
    session.update(Paths.approvalProviderName, 'Örnek Onay');
    session.update(Paths.returnReferenceNumber, '0042');

    expect(pathErrors).toEqual([]);
    expect(session.input.returnedBy).toEqual({ name: 'Ali Deneme' });
    expect(session.input.cargo).toEqual({ taxId: '1111111111' });
    expect(session.input.approval).toEqual({ code: '915027', provider: { name: 'Örnek Onay' } });
    expect(session.input.returnReference).toEqual({ number: '0042' });
  });

  it("unset('cargo') alanı siler, XML'de DeliveryParty kalmaz", () => {
    const { session } = open(seed('d-'));
    expect(session.buildXml()).toContain('<cac:DeliveryParty>');
    session.unset('cargo');
    expect(session.input.cargo).toBeUndefined();
    expect(session.buildXml()).not.toContain('<cac:DeliveryParty>');
  });

  it('IADE → SATIS: iade belgesi dururken ret, unset sonrası temiz', () => {
    const { session } = open(seed('c-'));
    session.update(Paths.type, 'SATIS');
    expect(codes(session)).toContain('EXPENSE_RECEIPT_FIELD_NOT_ALLOWED');
    session.unset('returnReference');
    expect(codes(session)).toEqual([]);
  });

  it('faturalı iade → belgesiz: eski numara dururken ret, silinince temiz ve numara yolu açık kalır', () => {
    const { session, pathErrors } = open(seed('c-'));
    session.update(Paths.returnReferenceKind, 'BELGESIZ');
    expect(codes(session)).toEqual(['EXPENSE_RECEIPT_FIELD_NOT_ALLOWED']);
    session.update(Paths.returnReferenceNumber, '');
    expect(codes(session)).toEqual([]);
    expect(session.buildXml()).toContain('<cbc:ID schemeID="BELGESIZ"/>');
    expect(pathErrors).toEqual([]);
  });

  it('lines[0].vatPercent güncellemesi calculated olayında ödeneceği değiştirir', () => {
    const { session } = open(seed('c-'));
    const payables: number[] = [];
    session.on('calculated', c => payables.push(c.totals.payableAmount));
    session.update(Paths.lineVatPercent(0), 0);
    session.update(Paths.lineVatPercent(0), 20);
    const [without, withVat] = payables.slice(-2);
    expect(withVat).toBeGreaterThan(without);
  });

  it('bilinmeyen yol path-error yayar; UBL yuva adı ve e-MM adı yol değildir', () => {
    const { session, pathErrors } = open(seed('a-'));
    session.update('customer.name' as never, 'X' as never);
    session.update('producer.name' as never, 'X' as never);
    expect(pathErrors.map(e => e.code)).toEqual(['UNKNOWN_PATH', 'UNKNOWN_PATH']);
    expect(EXPENSE_RECEIPT_READ_ONLY_PATHS.size).toBe(0);
  });

  it('ek kimlik yalnız düzenleyene yazılır ve XML`e çıkar', () => {
    const { session } = open(seed('a-'));
    session.setIdentifications('issuer', [{ schemeId: 'MERSISNO', value: '0123456789012345' }]);
    expect(session.buildXml()).toContain('schemeID="MERSISNO">0123456789012345<');
    // Kişilerin tek kimliği vardır; seçici tipte de yoktur.
    // @ts-expect-error 'counterparty' kimlik seçicisi değildir
    session.setIdentifications('counterparty', []);
  });
});
