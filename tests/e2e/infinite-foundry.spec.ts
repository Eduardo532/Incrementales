import { expect, test } from '@playwright/test';

test.describe('Juego 01 — Infinite Foundry E2E', () => {
  test('abre desde el HUB, opera producción/compra, persiste tras recarga y vuelve al HUB', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/game/infinite-foundry');
    await expect(page.getByText('INFINITE FOUNDRY')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow, 'Scroll horizontal detectado en Infinite Foundry').toBe(false);

    // Prensar hierro manualmente (arranca con 12 MIN, 10 CRB, 4 Fe -> queda 8 Fe)
    await page.getByRole('button', { name: /Prensar Hierro/i }).click();
    await expect(page.getByText('Prensados: 1')).toBeVisible();
    await page.getByRole('button', { name: /Prensar Hierro/i }).click();
    await expect(page.getByText('Prensados: 2')).toBeVisible();

    // Construir 1 Extractor de Mineral (costo base 8 Fe)
    const buyExtractor = page.getByRole('button', { name: /Construir ×1 · 8 Fe/i });
    await expect(buyExtractor).toBeEnabled();
    await buyExtractor.click();
    await expect(page.getByText(/Extracción base · Tierra · Und: 1/)).toBeVisible();

    // Volver al HUB (dispara flushSave y dispose)
    await page.getByRole('button', { name: /Volver al HUB/i }).click();
    await expect(page.getByText('Jugados recientemente')).toBeVisible();

    // Recargar y reingresar para verificar persistencia real en IndexedDB
    await page.reload();
    await page.goto('/game/infinite-foundry');
    await expect(page.getByText(/Extracción base · Tierra · Und: 1/)).toBeVisible();

    expect(errors).toEqual([]);
  });
});
