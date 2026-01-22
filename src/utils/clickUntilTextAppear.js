export async function clickUntilTextAppear(page, selector, redirectCondition, timeout = 30000) {
  await page.waitForSelector(selector, { visible: true });

  await page.click(selector);

  try {
    await page.waitForFunction(
      () => {
        const h1 = document.querySelector('h1.no-padding');
        return h1 && h1.innerText.toLowerCase().includes('termos');
      },
      { timeout }
    );

    return true;
  } catch {
    throw new Error('Tela de termos não encontrada dentro do timeout');
  }
}
