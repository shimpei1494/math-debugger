import { test, expect } from 'e2e';

test('内積を直交させてリセットする', async ({ app, screen }) => {
  await app.open('/');
  const result = screen.getByRole('status');
  await expect(result).toHaveText('3.00');
  await screen.getByRole('button', { name: '直交させる' }).click();
  await expect(result).toHaveText('0.00');
  await screen.getByRole('button', { name: 'リセット' }).click();
  await expect(result).toHaveText('3.00');
});
