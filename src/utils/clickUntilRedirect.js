export async function clickUntilRedirect(page, selector, redirectCondition, timeout = 30000) {
  const start = Date.now();

  await page.waitForSelector(selector, { visible: true });

  while (Date.now() - start < timeout) {
    try {
      await page.click(selector);

      const redirected = await page.waitForFunction(
        redirectCondition,
        { timeout: 2000 }
      ).then(() => true).catch(() => false);

      if (redirected) return true;
    } catch (_) {}

    await new Promise(r => setTimeout(r, 500));
  }

  throw new Error('Redirect não ocorreu dentro do timeout');
}
