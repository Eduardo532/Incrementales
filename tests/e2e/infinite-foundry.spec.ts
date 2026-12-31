import { expect, test } from '@playwright/test';

test.describe('Juego 01 — Infinite Foundry v2.0 (Living Foundry) E2E', () => {
  test('arranca en Min 0 unfolding, completa primeros pasos, abre Bitácora (?) y persiste tras recarga', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/game/infinite-foundry');
    await expect(page.getByText('INFINITE FOUNDRY')).toBeVisible();
    await expect(page.getByText(/FORJAR HIERRO/i)).toBeVisible();
    await expect(page.getByText('TUTORIAL · PASO 1 / 6')).toBeVisible();

    // Unfolding estricto Min 0: indicadores RED MW y ESCORIA ocultos inicialmente
    await expect(page.getByText('RED MW', { exact: true })).toHaveCount(0);
    await expect(page.getByText('ESCORIA', { exact: true })).toHaveCount(0);

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow, 'Scroll horizontal detectado en Infinite Foundry v2.0').toBe(false);

    // 3 golpes en crisol: 4 -> 6 -> 8 -> 10 Fe
    const forgeBtn = page.getByRole('button', { name: /FORJAR HIERRO/i });
    await forgeBtn.click();
    await forgeBtn.click();
    await forgeBtn.click();
    await expect(page.getByText('TUTORIAL · PASO 2 / 6')).toBeVisible();

    // Construir 1x Extractor (costo base 10 Fe)
    const buyExtractor = page.getByRole('button', { name: /Construir ×1 · 10 Fe/i });
    await expect(buyExtractor).toBeEnabled();
    await buyExtractor.click();
    await expect(page.getByText(/Und: 1/)).toBeVisible();
    await expect(page.getByText('TUTORIAL · PASO 3 / 6')).toBeVisible();

    // En móvil probar bottom sheet de recurso en pestaña Recursos
    const isMobile = testInfo.project.use.viewport!.width < 1024;
    if (isMobile) {
      await page.getByRole('button', { name: 'Recursos' }).click();
      await page
        .getByRole('button', { name: /Hierro/i })
        .first()
        .click();
      await expect(page.getByText(/HIERRO \[Fe\] · BALANCE/i)).toBeVisible();
      await page.getByRole('button', { name: 'Cerrar detalle de recurso' }).click();
      await page.getByRole('button', { name: 'Planta' }).click();
    }

    // Abrir y cerrar Bitácora (?)
    await page.getByRole('button', { name: 'Abrir Bitácora de Ingeniería' }).click();
    await expect(page.getByText('BITÁCORA DE INGENIERÍA')).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar bitácora' }).click();

    // Volver al HUB (flushSave + dispose)
    await page.getByRole('button', { name: /Volver al HUB/i }).click();
    await expect(page.getByText('Jugados recientemente')).toBeVisible();

    // Recargar y reingresar para verificar persistencia real v2
    await page.reload();
    await page.goto('/game/infinite-foundry');
    await expect(page.getByText(/Und: 1/)).toBeVisible();

    expect(errors).toEqual([]);
  });
});
