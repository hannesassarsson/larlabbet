import type { Page } from '@playwright/test';
import { addStudents, createClass, createTeacher, expect, test } from './helpers';

/**
 * Tavelläget: lektionsskärmen för projektor och smartboard.
 * Körs i iPad-storlek (liggande och stående) och i projektorstorlek 1920×1080.
 */
const add = async (page: Page, name: string) => {
  await page.getByRole('button', { name: 'Lägg till', exact: true }).click();
  await page.locator('.tv-tile', { hasText: name }).click();
  await expect(page.locator('.tv-widget', { has: page.locator('.tv-head-title', { hasText: name }) })).toBeVisible();
};
const widget = (page: Page, name: string) => page.locator('.tv-widget', { has: page.locator('.tv-head-title', { hasText: name }) });

/** Ingen widget sticker ut utanför tavlan, och inga knappar är för små att trycka på. */
async function expectTidy(page: Page) {
  const area = await page.locator('.tv-area').boundingBox();
  for (const w of await page.locator('.tv-widget').all()) {
    const b = (await w.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(area!.x - 1);
    expect(b.y).toBeGreaterThanOrEqual(area!.y - 1);
    expect(b.x + b.width).toBeLessThanOrEqual(area!.x + area!.width + 1);
    expect(b.y + b.height).toBeLessThanOrEqual(area!.y + area!.height + 1);
  }
  for (const btn of await page.locator('.tv-bar button, .tv-head button').all()) {
    const b = (await btn.boundingBox())!;
    expect(Math.min(b.width, b.height), 'Tryckytan är för liten').toBeGreaterThanOrEqual(44);
  }
}

test.describe('tavelläge', () => {
  test('startar tomt, lägger till widgetar och minns tavlan efter omladdning', async ({ page }) => {
    await page.goto('/tavla');
    await expect(page.getByText('Tavlan är tom.')).toBeVisible();
    await page.getByRole('button', { name: 'Lägg till något' }).click();
    await page.locator('.tv-tile', { hasText: 'Timer' }).click();
    await add(page, 'Arbetsläge');
    await add(page, 'Dagens schema');
    await add(page, 'Text');
    await page.locator('textarea').fill('Gör sid 12–13');
    await page.getByRole('button', { name: 'Klar', exact: true }).click();
    await expect(widget(page, 'Text').locator('.tv-fit-inner')).toHaveText('Gör sid 12–13');

    // Bild: två tryck från tavlan.
    await page.getByRole('button', { name: 'Lägg till', exact: true }).click();
    await page.locator('.tv-pick', { hasText: 'Tyst arbete' }).click();
    await expect(page.locator('.tv-bild figcaption')).toHaveText('Tyst arbete');

    await page.getByRole('radio', { name: 'Viska' }).click();
    await expect(page.getByRole('radio', { name: 'Viska' })).toHaveAttribute('aria-checked', 'true');
    await expectTidy(page);

    await page.reload();
    await expect(page.locator('.tv-widget')).toHaveCount(5);
    await expect(page.getByRole('radio', { name: 'Viska' })).toHaveAttribute('aria-checked', 'true');

    await widget(page, 'Text').getByRole('button', { name: 'Ta bort Text' }).click();
    await expect(page.locator('.tv-widget')).toHaveCount(4);
  });

  test('timern räknar ned, pausar och säger till när tiden är slut', async ({ page }) => {
    await page.clock.install();
    await page.goto('/tavla');
    await add(page, 'Timer');
    const t = widget(page, 'Timer');
    await t.getByRole('button', { name: '1 min', exact: true }).click();
    await expect(t.locator('.tv-digits')).toHaveText('1:00');
    await page.clock.runFor(20_000);
    await expect(t.locator('.tv-digits')).toHaveText('0:40');
    await t.getByRole('button', { name: 'Pausa' }).click();
    await page.clock.runFor(10_000);
    await expect(t.locator('.tv-digits')).toHaveText('0:40');
    await t.getByRole('button', { name: 'Fortsätt' }).click();
    await page.clock.runFor(41_000);
    await expect(t.getByText('Tiden är slut!')).toBeVisible();

    // Egen tid
    await t.getByRole('button', { name: 'Egen tid' }).click();
    await t.getByRole('button', { name: 'En minut mer' }).click();
    await t.getByRole('button', { name: 'Starta' }).click();
    await expect(t.locator('.tv-digits')).toHaveText('2:00');
  });

  test('flyttas och ändrar storlek med touch och mus', async ({ page }) => {
    await page.goto('/tavla');
    await add(page, 'Timer');
    const w = widget(page, 'Timer');
    const before = (await w.boundingBox())!;
    const head = (await w.locator('.tv-head-title').boundingBox())!;
    await page.mouse.move(head.x + 10, head.y + 10);
    await page.mouse.down();
    await page.mouse.move(head.x + 210, head.y + 110, { steps: 8 });
    await page.mouse.up();
    const moved = (await w.boundingBox())!;
    expect(moved.x).toBeGreaterThan(before.x + 150);
    expect(moved.y).toBeGreaterThan(before.y + 60);

    const corner = (await w.locator('.tv-resize').boundingBox())!;
    await page.mouse.move(corner.x + 18, corner.y + 18);
    await page.mouse.down();
    await page.mouse.move(corner.x + 118, corner.y + 68, { steps: 8 });
    await page.mouse.up();
    const bigger = (await w.boundingBox())!;
    expect(bigger.width).toBeGreaterThan(moved.width + 60);

    // Tangentbord
    await w.locator('.tv-head').focus();
    await page.keyboard.press('ArrowLeft');
    expect((await w.boundingBox())!.x).toBeLessThan(bigger.x);
    await expectTidy(page);
  });

  test('utan inloggning: slumparen ber läraren logga in, och Mina tavlor sparar inte', async ({ page }) => {
    await page.goto('/tavla');
    await add(page, 'Namnslumpare');
    await expect(widget(page, 'Namnslumpare').getByRole('link', { name: 'Logga in' })).toBeVisible();
    await page.getByRole('button', { name: 'Mina tavlor' }).click();
    await expect(page.getByText('Logga in som lärare för att spara')).toBeVisible();
  });

  test('lärare: namnslumpare och grupper med klassens elever, och Mina tavlor', async ({ page }) => {
    await createTeacher(page);
    const classId = await createClass(page, '3B', 'Åk 3');
    await addStudents(page, classId, ['Alva', 'Bo', 'Cleo', 'Dino', 'Elsa', 'Frej', 'Greta']);

    await page.goto(`/larare/klass/${classId}`);
    await page.getByRole('link', { name: 'Tavelläge' }).click();
    await expect(page).toHaveURL(/\/tavla$/);

    await add(page, 'Namnslumpare');
    const s = widget(page, 'Namnslumpare');
    await expect(s.getByText('7 av 7 här')).toBeVisible();
    const names = new Set<string>();
    for (let i = 0; i < 7; i++) {
      await s.getByRole('button', { name: 'Slumpa fram' }).click();
      await expect(s.getByText(`${i + 1} valda, ${6 - i} kvar`)).toBeVisible();
      names.add(await s.locator('.tv-slump-name > span:last-child').innerText());
    }
    expect(names.size).toBe(7); // ingen valdes två gånger

    // Frånvaro gäller både slumparen och grupperna.
    await s.getByRole('button', { name: 'Frånvaro' }).click();
    await s.getByRole('button', { name: 'Greta' }).click();
    await s.getByRole('button', { name: 'Klar' }).click();
    await expect(s.getByText('6 av 7 här')).toBeVisible();

    await add(page, 'Gruppskapare');
    const g = widget(page, 'Gruppskapare');
    await g.getByRole('radio', { name: 'Elever per grupp' }).click();
    await g.getByRole('button', { name: 'Färre' }).click();
    await g.getByRole('button', { name: 'Färre' }).click(); // 2 per grupp
    await g.getByRole('button', { name: 'Skapa grupper' }).click();
    await expect(g.locator('.tv-group-grid > li')).toHaveCount(3);
    await expect(g.locator('.tv-group-grid li li')).toHaveCount(6);
    await expect(g.getByText('Greta')).toHaveCount(0);

    // Spara som "Mattelektion", börja om och öppna den igen.
    await page.getByRole('button', { name: 'Mina tavlor' }).click();
    await page.fill('#tv-name', 'Mattelektion');
    await page.getByRole('button', { name: 'Spara', exact: true }).click();
    await expect(page.getByText('”Mattelektion” är sparad.')).toBeVisible();
    await page.getByRole('button', { name: 'Börja på en ny tom tavla' }).click();
    await expect(page.locator('.tv-widget')).toHaveCount(0);
    await page.getByRole('button', { name: 'Mina tavlor' }).click();
    await page.getByRole('button', { name: /^Mattelektion/ }).click();
    await expect(page.locator('.tv-widget')).toHaveCount(2);
    await expect(page.locator('.tv-bar-title')).toHaveText('Mattelektion');

    // Inga elevnamn i det som sparades.
    const saved = await page.evaluate(() => localStorage.getItem('leklandet:demo-db'));
    const boards = JSON.parse(saved!).boards;
    expect(boards).toHaveLength(1);
    expect(JSON.stringify(boards)).not.toMatch(/Alva|Greta|Bo"/);
  });

  test('klassquiz startas från tavlan och visar koden stort', async ({ page }) => {
    await page.goto('/tavla');
    await add(page, 'Klassquiz');
    await widget(page, 'Klassquiz').getByRole('button', { name: 'Starta ett klassquiz' }).click();
    await expect(page).toHaveURL(/\/quiz$/);
    await page.getByRole('button', { name: 'Starta quiz', exact: true }).click();
    await expect(page).toHaveURL(/\/quiz\/vard$/);
    await page.getByRole('button', { name: 'Till tavlan' }).click();
    await expect(page).toHaveURL(/\/tavla$/);
    const q = widget(page, 'Klassquiz');
    await expect(q.locator('.tv-quiz-code')).toHaveText(/^\d{3} \d{3}$/);
    await expect(q.getByRole('img', { name: 'QR-kod till quizet' })).toBeVisible();
    await q.getByRole('button', { name: 'Visa quizet och starta' }).click();
    await expect(page).toHaveURL(/\/quiz\/vard$/);
  });

  test('ljudmätaren förklarar att inget spelas in', async ({ page }) => {
    await page.goto('/tavla');
    await add(page, 'Ljudmätare');
    await expect(widget(page, 'Ljudmätare').getByText('Inget spelas in, sparas eller skickas.')).toBeVisible();
  });
});
