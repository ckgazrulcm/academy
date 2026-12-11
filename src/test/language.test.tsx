import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '../contexts/LanguageContext';

function LangProbe() {
  const { language, dir, setLanguage, t } = useLanguage();
  return (
    <div>
      <span data-testid="lang">{language}</span>
      <span data-testid="dir">{dir}</span>
      <span data-testid="tagline">{t.brand.tagline}</span>
      <button onClick={() => void setLanguage('ar')}>Switch AR</button>
      <button onClick={() => void setLanguage('en')}>Switch EN</button>
    </div>
  );
}

describe('LanguageProvider RTL & default Bahasa Melayu behavior', () => {
  it('defaults to Bahasa Melayu (ms) with LTR and switches to Arabic RTL cleanly', () => {
    localStorage.clear();
    render(
      <LanguageProvider>
        <LangProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('lang').textContent).toBe('ms');
    expect(screen.getByTestId('dir').textContent).toBe('ltr');

    fireEvent.click(screen.getByText('Switch AR'));
    expect(screen.getByTestId('lang').textContent).toBe('ar');
    expect(screen.getByTestId('dir').textContent).toBe('rtl');
    expect(document.documentElement.dir).toBe('rtl');

    fireEvent.click(screen.getByText('Switch EN'));
    expect(screen.getByTestId('lang').textContent).toBe('en');
    expect(screen.getByTestId('dir').textContent).toBe('ltr');
    expect(document.documentElement.dir).toBe('ltr');
  });
});
