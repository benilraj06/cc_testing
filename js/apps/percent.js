PK.register({
  id: 'percent',
  title: 'Percentage Calculator',
  desc: 'Percent of a number, percentage change, increases, discounts and more.',
  icon: 'i-percent',
  category: 'Convert & Format',
  keywords: 'percent percentage calculator increase decrease change discount tip tax markup ratio',
  html: `
    <div class="card pc-card" data-calc="of">
      <div class="card-title">Percent of a number</div>
      <div class="pc-line">
        <span>What is</span>
        <span class="pc-grp"><input class="input pc-in" data-arg="a" inputmode="decimal" autocomplete="off" aria-label="Percent" value="15"><span>% of</span></span>
        <span class="pc-grp"><input class="input pc-in" data-arg="b" inputmode="decimal" autocomplete="off" aria-label="Number" value="80"><span>?</span></span>
      </div>
      <div class="pc-result"><output class="pc-out"></output>${PK.copyButton()}</div>
      <p class="status pc-note"></p>
    </div>

    <div class="card pc-card" data-calc="ratio">
      <div class="card-title">What percent is it?</div>
      <div class="pc-line">
        <span class="pc-grp"><input class="input pc-in" data-arg="a" inputmode="decimal" autocomplete="off" aria-label="Part" value="30"><span>is what % of</span></span>
        <span class="pc-grp"><input class="input pc-in" data-arg="b" inputmode="decimal" autocomplete="off" aria-label="Whole" value="120"><span>?</span></span>
      </div>
      <div class="pc-result"><output class="pc-out"></output>${PK.copyButton()}</div>
      <p class="status pc-note"></p>
    </div>

    <div class="card pc-card" data-calc="change">
      <div class="card-title">Percentage change</div>
      <div class="pc-line">
        <span>From</span>
        <span class="pc-grp"><input class="input pc-in" data-arg="a" inputmode="decimal" autocomplete="off" aria-label="Old value" value="50"><span>to</span></span>
        <input class="input pc-in" data-arg="b" inputmode="decimal" autocomplete="off" aria-label="New value" value="65">
      </div>
      <div class="pc-result"><output class="pc-out"></output>${PK.copyButton()}</div>
      <p class="status pc-note"></p>
    </div>

    <div class="card pc-card" data-calc="adjust">
      <div class="card-title">Increase or decrease by a percent</div>
      <div class="pc-line">
        <input class="input pc-in" data-arg="b" inputmode="decimal" autocomplete="off" aria-label="Number" value="200">
        <select class="input pc-sel" data-arg="op" aria-label="Increase or decrease">
          <option value="1">plus</option>
          <option value="-1" selected>minus</option>
        </select>
        <span class="pc-grp"><input class="input pc-in" data-arg="a" inputmode="decimal" autocomplete="off" aria-label="Percent" value="25"><span>%</span></span>
      </div>
      <div class="pc-result"><output class="pc-out"></output>${PK.copyButton()}</div>
      <p class="status pc-note"></p>
    </div>

    <div class="card pc-card" data-calc="whole">
      <div class="card-title">Find the whole</div>
      <div class="pc-line">
        <span class="pc-grp"><input class="input pc-in" data-arg="a" inputmode="decimal" autocomplete="off" aria-label="Part" value="45"><span>is</span></span>
        <span class="pc-grp"><input class="input pc-in" data-arg="b" inputmode="decimal" autocomplete="off" aria-label="Percent" value="30"><span>% of what?</span></span>
      </div>
      <div class="pc-result"><output class="pc-out"></output>${PK.copyButton()}</div>
      <p class="status pc-note"></p>
    </div>`,

  init(root) {
    // "1,234.5", " 15 % " and "1_000" are all fine.
    const num = (s) => {
      const t = String(s).replace(/[\s,_%]/g, '');
      return t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? NaN : Number(t);
    };
    // Rounds away float noise (0.1 + 0.2), then formats for reading and copying.
    const clean = (v) => Number(v.toPrecision(12));
    const show = (v) => {
      const a = Math.abs(v);
      if (a !== 0 && (a >= 1e15 || a < 1e-6)) return v.toExponential(6).replace(/\.?0+e/, 'e');
      return v.toLocaleString('en-US', { maximumFractionDigits: 8 });
    };
    const plain = (v) => String(clean(v));

    const CALCS = {
      of: ({ a, b }) => {
        const r = clean(a / 100 * b);
        return { value: r, text: show(r), note: `${show(a)}% of ${show(b)} is ${show(r)}.` };
      },
      ratio: ({ a, b }) => {
        if (b === 0) return { error: 'The whole can’t be zero.' };
        const r = clean(a / b * 100);
        return { value: r, text: `${show(r)}%`, copy: `${plain(r)}%`, note: `${show(a)} out of ${show(b)}.` };
      },
      change: ({ a, b }) => {
        if (a === 0) return { error: 'Can’t work out a percentage change from zero.' };
        const r = clean((b - a) / Math.abs(a) * 100);
        const diff = clean(b - a);
        const word = r > 0 ? 'increase' : r < 0 ? 'decrease' : 'no change';
        return {
          value: r,
          text: r === 0 ? '0%' : `${r > 0 ? '+' : '−'}${show(Math.abs(r))}%`,
          copy: `${plain(r)}%`,
          note: r === 0 ? 'The values are the same.' : `A ${show(Math.abs(r))}% ${word}: ${diff > 0 ? 'up' : 'down'} ${show(Math.abs(diff))}.`,
          kind: r > 0 ? 'up' : r < 0 ? 'down' : '',
        };
      },
      adjust: ({ a, b, op }) => {
        const delta = clean(b * a / 100);
        const r = clean(b + op * delta);
        return { value: r, text: show(r), note: `${op > 0 ? 'Adds' : 'Takes off'} ${show(Math.abs(delta))} (${show(a)}% of ${show(b)}).` };
      },
      whole: ({ a, b }) => {
        if (b === 0) return { error: 'The percent can’t be zero.' };
        const r = clean(a / b * 100);
        return { value: r, text: show(r), note: `${show(a)} is ${show(b)}% of ${show(r)}.` };
      },
    };

    root.querySelectorAll('.pc-card').forEach((card) => {
      const calc = CALCS[card.dataset.calc];
      const out = card.querySelector('.pc-out');
      const note = card.querySelector('.pc-note');
      const copyBtn = card.querySelector('[data-copy]');
      const fields = [...card.querySelectorAll('[data-arg]')];
      let copyText = '';
      PK.setupCopy(copyBtn, () => copyText);

      function update() {
        const args = {};
        let bad = false;
        for (const f of fields) {
          const v = f.tagName === 'SELECT' ? Number(f.value) : num(f.value);
          const empty = f.tagName !== 'SELECT' && !f.value.trim();
          f.classList.toggle('invalid', !empty && !Number.isFinite(v));
          if (!Number.isFinite(v)) bad = true;
          args[f.dataset.arg] = v;
        }
        out.className = 'pc-out';
        copyBtn.disabled = true;
        if (bad) {
          out.textContent = '—';
          const invalid = fields.some((f) => f.classList.contains('invalid'));
          PK.setStatus(note, invalid ? 'Enter numbers only, like 12.5 or 1,200.' : '', invalid);
          return;
        }
        const r = calc(args);
        if (r.error) {
          out.textContent = '—';
          PK.setStatus(note, r.error, true);
          return;
        }
        out.textContent = r.text;
        if (r.kind) out.classList.add(r.kind);
        copyText = r.copy || plain(r.value);
        copyBtn.disabled = false;
        PK.setStatus(note, r.note);
      }
      card.addEventListener('input', update);
      card.addEventListener('change', update);
      update();
    });
  },
});
