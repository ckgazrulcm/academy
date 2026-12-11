import { describe, expect, it } from 'vitest';
import { translations } from '../i18n/translations';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return [prefix];
  }
  return Object.entries(obj).flatMap(([k, v]) =>
    collectKeys(v, prefix ? `${prefix}.${k}` : k)
  );
}

describe('Multilingual dictionary parity (MS, EN, AR)', () => {
  it('has identical translation keys across ms, en, and ar', () => {
    const msKeys = collectKeys(translations.ms).sort();
    const enKeys = collectKeys(translations.en).sort();
    const arKeys = collectKeys(translations.ar).sort();

    expect(enKeys).toEqual(msKeys);
    expect(arKeys).toEqual(msKeys);
  });

  it('includes non-MQA accreditation statement in all three languages', () => {
    expect(translations.ms.certificates.disclaimer).toContain('MQA');
    expect(translations.en.certificates.disclaimer).toContain('MQA');
    expect(translations.ar.certificates.disclaimer).toContain('MQA');
  });
});
