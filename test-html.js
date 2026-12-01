import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 5000));
  
  const bodyHTML = await page.evaluate(() => document.body.innerHTML);
  console.log('HTML length:', bodyHTML.length);
  
  // write to a file to inspect
  import('fs').then(fs => fs.writeFileSync('debug.html', bodyHTML));

  await browser.close();
})();
