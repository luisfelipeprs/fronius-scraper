const puppeteer = require('puppeteer');
const { clickUntilRedirect } = require('./utils/clickUntilRedirect');
const { clickUntilTextAppear } = require('./utils/clickUntilTextAppear');

async function auth(userName, password) {
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ['--start-maximized']
  });

  const page = await browser.newPage();

  try {
    console.log('Abrindo SolarWeb');

    await page.goto(
      'https://www.solarweb.com/?sp=Solar.web+-+Portals&tenantDomain=carbon.super',
      { waitUntil: 'networkidle2', timeout: 60000 }
    );

    try {
      await page.waitForSelector('.CybotCookiebotDialogBodyButton', { timeout: 10000 });
      await page.click('.CybotCookiebotDialogBodyButton');
      console.log('Cookies aceitos');
    } catch {
      console.log('Modal de cookies não exibido');
    }

    console.log('Indo para login externo');

    await page.waitForSelector('.js-external-login-btn', { visible: true });
    // await page.click('.js-external-login-btn');

    await clickUntilRedirect(
      page,
      '.js-external-login-btn',
      () => window.location.href.includes('authenticationendpoint/login.do'),
      60000
    );

    await page.waitForFunction(
      () => window.location.href.includes('authenticationendpoint/login.do'),
      { timeout: 60000 }
    );

    console.log('Página de login Fronius carregada');

    await page.waitForSelector('#usernameUserInput', { visible: true });
    await page.type('#usernameUserInput', userName, { delay: 50 });

    await page.waitForSelector('#password', { visible: true });
    await page.type('#password', password, { delay: 50 });

    await page.waitForFunction(() => {
      const btn = document.querySelector('.btn-fro');
      return btn && !btn.disabled;
    }, { timeout: 30000 });

    console.log('Enviando login...');
    await clickUntilTextAppear(page, '.btn-fro', 60000);


    console.log('Chegou na página de aceitação dos termos');

    console.log('Login efetuado, tela de termos');

    await page.waitForSelector('#AgreedWithLicense', { visible: true });

    const isChecked = await page.$eval(
      '#AgreedWithLicense',
      el => el.checked
    );

    if (!isChecked) {
      await page.click('#AgreedWithLicense');
    }

    await page.waitForSelector('button.btn.btn-primary', { visible: true });
    await page.click('button.btn.btn-primary');

    await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 });

    console.log('Termos aceitos e login completo!');

    return { success: true, error: null }

  } catch (err) {
    console.error('Erro no fluxo de autenticação:', err.message);
    throw new Error('accept terms failed');
  } finally {
    await browser.close();
  }
}

module.exports = { auth };
