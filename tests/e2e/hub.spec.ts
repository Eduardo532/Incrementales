import { expect, test } from '@playwright/test';

test.describe('HUB Incrementales — navegación, persistencia y responsive', () => {
  test('carga catálogo, sin errores ni overflow horizontal, y persiste favoritos y ajustes', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByText('10 de 10 títulos')).toBeVisible();

    // Comprobar cero overflow horizontal en el viewport actual
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow, 'Se detectó scroll horizontal inesperado').toBe(false);

    // Búsqueda y filtro
    const search = page.getByLabel('Buscar videojuegos');
    await search.fill('Alchemist');
    await expect(page.getByText('1 de 10 títulos')).toBeVisible();
    await search.fill('');
    await expect(page.getByText('10 de 10 títulos')).toBeVisible();

    // Marcar favorito y verificar persistencia tras recarga
    const favBtn = page.getByRole('button', { name: 'Añadir Infinite Foundry a favoritos' });
    await favBtn.click();
    await expect(
      page.getByRole('button', { name: 'Quitar Infinite Foundry de favoritos' }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole('button', { name: 'Quitar Infinite Foundry de favoritos' }),
    ).toBeVisible();

    // Navegar a ficha de proyecto Planificado (sin botón Jugar falso)
    await page.goto('/game/void-corporation');
    await expect(page.getByRole('heading', { name: 'Void Corporation' })).toBeVisible();
    await expect(page.getByText(/Proyecto planificado/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /^jugar$/i })).toHaveCount(0);

    // Navegar a estadísticas honestas
    await page.goto('/stats');
    await expect(page.getByText(/Aún no hay estadísticas de partida/i)).toBeVisible();

    // Navegar a ajustes, activar movimiento reducido y comprobar persistencia tras recarga
    await page.goto('/settings');
    const rmCheckbox = page.getByLabel(/Reducir movimiento/i);
    await rmCheckbox.check();
    await expect(rmCheckbox).toBeChecked();
    await page.reload();
    await expect(page.getByLabel(/Reducir movimiento/i)).toBeChecked();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
