import { chromium } from 'playwright';

const url = process.argv[2] || 'http://127.0.0.1:5174';

try {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  const messages = [];

  page.on('console', msg => messages.push({ type: 'console:' + msg.type(), text: msg.text() }));
  page.on('pageerror', err => messages.push({ type: 'pageerror', text: err.message, stack: err.stack }));
  page.on('response', resp => {
    if (resp.status() >= 400) messages.push({ type: 'response', text: `${resp.status()} ${resp.url()}` });
  });

  try {
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  } catch (err) {
    messages.push({ type: 'goto-error', text: err.message });
  }

  // wait a bit for async scripts
  await page.waitForTimeout(3000);

  console.log('CONSOLE_MESSAGES_START');
  for (const m of messages) console.log(m.stack ? `${m.type} ${m.text}\n${m.stack}` : `${m.type} ${m.text}`);
  console.log('CONSOLE_MESSAGES_END');

  await browser.close();
} catch (err) {
  console.error('SCRIPT_ERROR', err);
  process.exit(2);
}
