// usage: node pdf.cjs <html> <out.pdf> — print a local HTML file to PDF using its CSS page size
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [html, out] = process.argv.slice(2);
  const b = await chromium.launch(); const pg = await b.newPage();
  pg.on('pageerror', (e) => console.log('pageerror:', e.message));
  pg.on('requestfailed', (r) => console.log('requestfailed:', r.url().slice(0, 120)));
  await pg.goto('file://' + path.resolve(html), { waitUntil: 'load', timeout: 120000 });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  // fit pass: drop optional blocks (.opt, last first) from any frame (.rr .rl .fit) whose content overflows; report what still overflows
  const report = await pg.evaluate(() => {
    const out = [];
    const over = (b) => b.scrollHeight > b.clientHeight + 1;
    // flow pass: a .flow frame (e.g. the index) hands what does not fit on to the frame named in data-next
    document.querySelectorAll('.flow').forEach((b) => {
      const nxt = document.getElementById(b.dataset.next);
      if (!nxt) return;
      const over = () => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1;
      let guard = 0;
      while (over() && b.lastElementChild && guard++ < 2000) nxt.insertBefore(b.lastElementChild, nxt.firstChild);
      while (b.lastElementChild && /^(H4)$/.test(b.lastElementChild.tagName) || (b.lastElementChild && b.lastElementChild.classList.contains('grp')))
        nxt.insertBefore(b.lastElementChild, nxt.firstChild);
    });
    // fill pass: text pages (.fill) zoom their whole content up (to data-kmax) while it still fits the frame
    const bottomOf = (b) => { let m = -1e9; b.querySelectorAll(':scope > *').forEach((c) => { m = Math.max(m, c.getBoundingClientRect().bottom); }); return m; };
    const fitsPad = (b) => bottomOf(b) <= b.getBoundingClientRect().bottom + 0.5;
    document.querySelectorAll('.fill').forEach((b) => {
      const max = parseFloat(b.dataset.kmax || '1.22');
      let k = 1;
      if (!fitsPad(b)) return;
      while (k + 0.02 <= max + 1e-6) {
        b.style.zoom = (k + 0.02).toFixed(2);
        if (!fitsPad(b)) { b.style.zoom = k.toFixed(2); break; }
        k += 0.02;
      }
    });
    // grow pass: frames marked .grow scale their type/spacing (--k) up while everything still fits
    document.querySelectorAll('.grow').forEach((b) => {
      const max = parseFloat(b.dataset.kmax || '1.2');
      let k = 1;
      while (k < max && !over(b)) { k += 0.02; b.style.setProperty('--k', k.toFixed(2)); }
      if (over(b) && k > 1) b.style.setProperty('--k', (k - 0.02).toFixed(2));
    });
    document.querySelectorAll('.page').forEach((p, i) => {
      p.querySelectorAll('.rr, .rl, .fit').forEach((b) => {
        let guard = 0;
        while (b.scrollHeight > b.clientHeight + 1 && guard++ < 10) {
          const opts = b.querySelectorAll('.opt');
          if (!opts.length) break;
          opts[opts.length - 1].remove();
        }
        if (b.scrollHeight > b.clientHeight + 1) out.push(`OVERFLOW page ${i + 1} ${b.className}: ${b.scrollHeight - b.clientHeight}px`);
      });
      p.querySelectorAll('.idx').forEach((b) => {
        if (b.scrollWidth > b.clientWidth + 1) out.push(`OVERFLOW page ${i + 1} idx: ${b.scrollWidth - b.clientWidth}px wide`);
      });
      p.querySelectorAll('.pad').forEach((b) => {
        const d = bottomOf(b) - b.getBoundingClientRect().bottom;
        if (d > 1) out.push(`OVERFLOW page ${i + 1} pad: ${d.toFixed(0)}px`);
      });
    });
    return out;
  });
  if (report.length) console.log(report.join('\n'));
  await pg.pdf({ path: out, printBackground: true, preferCSSPageSize: true, timeout: 300000 });
  await b.close();
})();
