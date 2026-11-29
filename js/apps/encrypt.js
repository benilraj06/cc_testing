PK.register({
  id: 'encrypt',
  title: 'Encrypt / Decrypt',
  desc: 'Encrypt and decrypt text with AES or classic ciphers, using your own password or key.',
  icon: 'i-encrypt',
  category: 'Hash & Encode',
  keywords: 'encrypt decrypt encryption decryption cipher aes gcm cbc ctr password key pbkdf2 caesar vigenere xor secret',
  html: `
    <div class="segmented" role="radiogroup" aria-label="Mode">
      <label><input type="radio" name="encMode" value="enc" checked><span>Encrypt</span></label>
      <label><input type="radio" name="encMode" value="dec"><span>Decrypt</span></label>
    </div>

    <div class="card">
      <div class="row">
        <div class="field">
          <label class="field-label" for="encAlg">Algorithm</label>
          <select class="input" id="encAlg">
            <optgroup label="Secure (AES, built into your browser)">
              <option value="gcm-256" selected>AES-256-GCM (recommended)</option>
              <option value="gcm-128">AES-128-GCM</option>
              <option value="cbc-256">AES-256-CBC</option>
              <option value="cbc-128">AES-128-CBC</option>
              <option value="ctr-256">AES-256-CTR</option>
              <option value="ctr-128">AES-128-CTR</option>
            </optgroup>
            <optgroup label="Classic (not secure: puzzles and learning)">
              <option value="caesar">Caesar shift</option>
              <option value="vigenere">Vigenère</option>
              <option value="xor">XOR with key</option>
            </optgroup>
          </select>
        </div>
        <div class="field enc-aes-only">
          <span class="field-label">Key type</span>
          <div class="segmented enc-keytype" role="radiogroup" aria-label="Key type">
            <label><input type="radio" name="encKeyType" value="pass" checked><span>Password</span></label>
            <label><input type="radio" name="encKeyType" value="raw"><span>Raw key</span></label>
          </div>
        </div>
      </div>
      <p class="status" id="encAlgNote"></p>

      <div class="field" id="encPassField">
        <label class="field-label" for="encPass">Password <span class="val" id="encPassHint"></span></label>
        <div class="input-copy">
          <input class="input" id="encPass" type="password" autocomplete="new-password" spellcheck="false" placeholder="Choose a strong password">
          <button class="btn btn-ghost btn-sm" id="encPassShow" type="button" aria-pressed="false">Show</button>
        </div>
      </div>

      <div class="field" id="encRawField" hidden>
        <label class="field-label" for="encRaw">Key <span class="val" id="encRawHint"></span></label>
        <div class="input-copy">
          <input class="input mono-in" id="encRaw" autocomplete="off" spellcheck="false" placeholder="64 hex characters">
          <button class="btn btn-ghost btn-sm" id="encGen" type="button">Generate</button>
          ${PK.copyButton()}
        </div>
      </div>

      <div class="field" id="encClassicField" hidden>
        <label class="field-label" for="encClassic" id="encClassicLabel">Key</label>
        <input class="input mono-in" id="encClassic" autocomplete="off" spellcheck="false">
      </div>

      <details class="enc-adv enc-aes-only" id="encAdv">
        <summary>Advanced</summary>
        <div class="field">
          <span class="field-label">Format</span>
          <div class="segmented" role="radiogroup" aria-label="Format">
            <label><input type="radio" name="encFormat" value="bundle" checked><span>Bundled</span></label>
            <label><input type="radio" name="encFormat" value="raw"><span>Separate IV</span></label>
          </div>
          <p class="status" id="encFormatNote"></p>
        </div>
        <div id="encRawParams" hidden>
          <div class="row">
            <div class="field">
              <label class="field-label" for="encIV">IV / nonce (hex) <span class="val" id="encIVHint"></span></label>
              <input class="input mono-in" id="encIV" autocomplete="off" spellcheck="false">
            </div>
          </div>
          <div class="row" id="encSaltRow">
            <div class="field">
              <label class="field-label" for="encSalt">Salt (hex)</label>
              <input class="input mono-in" id="encSalt" autocomplete="off" spellcheck="false">
            </div>
            <div class="field" style="flex:0 1 160px">
              <label class="field-label" for="encIter">PBKDF2 rounds</label>
              <input class="input mono-in" id="encIter" inputmode="numeric" value="600000">
            </div>
          </div>
        </div>
        <div class="field">
          <span class="field-label">Encrypted text encoding</span>
          <div class="segmented" role="radiogroup" aria-label="Encoding">
            <label><input type="radio" name="encEnc" value="b64" checked><span>Base64</span></label>
            <label><input type="radio" name="encEnc" value="hex"><span>Hex</span></label>
          </div>
        </div>
      </details>
    </div>

    <div class="card">
      <label class="field-label" for="encIn" id="encInLabel">Text to encrypt</label>
      <textarea id="encIn" spellcheck="false" placeholder="Type or paste text…"></textarea>
      <div class="btn-row">
        <button class="btn btn-primary" id="encGo" type="button">${PK.icon('i-encrypt')}<span>Encrypt</span></button>
        <button class="btn btn-ghost" id="encClear" type="button">Clear</button>
      </div>
    </div>

    <div class="card result">
      <div class="result-head">
        <span class="field-label" id="encOutLabel">Encrypted</span>
        <div class="btn-row" style="margin:0">
          <button class="btn btn-ghost btn-sm" id="encFlip" type="button" disabled>Use as input</button>
          ${PK.copyButton()}
        </div>
      </div>
      <output id="encOut" class="mono enc-out"></output>
      <p class="status" id="encStatus">Everything happens on this device. Your text, password and key are never sent anywhere.</p>
    </div>

    <div class="card">
      <div class="card-title">Good to know</div>
      <ul class="tip-list muted">
        <li><strong>AES-GCM</strong> is the best choice: it also detects a wrong key or changed data. CBC and CTR only hide the text, and CTR can’t tell when the key is wrong.</li>
        <li>With a password, the key is made with PBKDF2-SHA256 (600,000 rounds) and a random salt, so the same text encrypts differently every time.</li>
        <li>The bundled output holds everything needed to decrypt except the password or key, including which algorithm was used.</li>
        <li>There’s no way to recover data if you lose the password or key.</li>
      </ul>
    </div>`,

  init(root, $) {
    const te = new TextEncoder();
    const ALGS = { gcm: 1, cbc: 2, ctr: 3 };
    const ALG_NAMES = { 1: 'gcm', 2: 'cbc', 3: 'ctr' };
    const WEB = { gcm: 'AES-GCM', cbc: 'AES-CBC', ctr: 'AES-CTR' };
    const IV_LEN = { gcm: 12, cbc: 16, ctr: 16 };
    const DEFAULT_ITER = 600000;
    const MAX_ITER = 10000000;     // refuse absurd values from pasted data
    const VERSION = 1;

    const outEl = $('#encOut');
    const status = $('#encStatus');
    const outCopy = root.querySelector('.result [data-copy]');
    const rawCopy = $('#encRawField [data-copy]');
    let outText = '';
    PK.setupCopy(outCopy, () => outText);
    PK.setupCopy(rawCopy, () => $('#encRaw').value.trim());
    outCopy.disabled = true;

    const val = (name) => root.querySelector(`input[name="${name}"]:checked`).value;
    const mode = () => val('encMode');
    const alg = () => $('#encAlg').value;
    const isAES = () => /^(gcm|cbc|ctr)-/.test(alg());
    const aesParts = (a = alg()) => { const [m, bits] = a.split('-'); return { m, bytes: Number(bits) / 8 }; };

    // ---------- Byte helpers ----------
    const toHex = (u8) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
    const fromHex = (s) => {
      const t = s.replace(/\s+/g, '').replace(/^0x/i, '');
      if (!t || t.length % 2 || /[^0-9a-f]/i.test(t)) return null;
      const out = new Uint8Array(t.length / 2);
      for (let i = 0; i < out.length; i++) out[i] = parseInt(t.substr(i * 2, 2), 16);
      return out;
    };
    const toB64 = (u8) => {
      let s = '';
      for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return btoa(s);
    };
    const fromB64 = (s) => {
      let t = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
      if (!t || /[^A-Za-z0-9+/=]/.test(t)) return null;
      t = t.replace(/=+$/, '');
      if (t.length % 4 === 1) return null;
      t += '='.repeat((4 - (t.length % 4)) % 4);
      try {
        const bin = atob(t);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
      } catch { return null; }
    };
    const encode = (u8) => (val('encEnc') === 'hex' ? toHex(u8) : toB64(u8));
    // Decodes with the chosen encoding, falling back to the other one.
    const decodeAny = (s) => {
      const order = val('encEnc') === 'hex' ? [fromHex, fromB64] : [fromB64, fromHex];
      for (const f of order) { const r = f(s); if (r && r.length) return r; }
      return null;
    };
    const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
    const concat = (...parts) => {
      const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let o = 0;
      for (const p of parts) { out.set(p, o); o += p.length; }
      return out;
    };
    const utf8 = (u8) => {
      try { return { text: new TextDecoder('utf-8', { fatal: true }).decode(u8), ok: true }; } catch { return { text: toHex(u8), ok: false }; }
    };

    // ---------- Keys ----------
    async function deriveKey(password, salt, iterations, m, bytes) {
      const base = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveKey']);
      return crypto.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
        base, { name: WEB[m], length: bytes * 8 }, false, ['encrypt', 'decrypt']);
    }
    const importRaw = (raw, m) => crypto.subtle.importKey('raw', raw, { name: WEB[m] }, false, ['encrypt', 'decrypt']);

    function params(m, iv, header) {
      if (m === 'gcm') return { name: 'AES-GCM', iv, ...(header ? { additionalData: header } : {}) };
      if (m === 'cbc') return { name: 'AES-CBC', iv };
      return { name: 'AES-CTR', counter: iv, length: 64 };
    }

    // Returns { key } or { error }.
    async function getKey(m, bytes, salt, iterations) {
      if (val('encKeyType') === 'pass') {
        const pw = $('#encPass').value;
        if (!pw) return { error: 'Enter a password.', field: $('#encPass') };
        return { key: await deriveKey(pw, salt, iterations, m, bytes) };
      }
      const raw = fromHex($('#encRaw').value);
      if (!raw || raw.length !== bytes) {
        return { error: `The key must be ${bytes * 2} hex characters (${bytes * 8} bits).`, field: $('#encRaw') };
      }
      return { key: await importRaw(raw, m) };
    }

    // Bundled layout:
    //   [version][alg][key bytes][kdf] (+ [rounds:4][salt:16] if kdf = 1) [iv][ciphertext]
    // For GCM the header is authenticated as additional data.
    function buildHeader(m, bytes, kdf, iterations, salt) {
      const h = [VERSION, ALGS[m], bytes, kdf ? 1 : 0];
      if (kdf) h.push((iterations >>> 24) & 255, (iterations >>> 16) & 255, (iterations >>> 8) & 255, iterations & 255, ...salt);
      return new Uint8Array(h);
    }

    function parseBundle(data) {
      if (data.length < 4 || data[0] !== VERSION || !ALG_NAMES[data[1]] || ![16, 32].includes(data[2]) || data[3] > 1) return null;
      const m = ALG_NAMES[data[1]];
      const bytes = data[2];
      const kdf = data[3] === 1;
      let o = 4, iterations = 0, salt = null;
      if (kdf) {
        if (data.length < 24) return null;
        iterations = ((data[4] << 24) >>> 0) + (data[5] << 16) + (data[6] << 8) + data[7];
        salt = data.slice(8, 24);
        o = 24;
      }
      const header = data.slice(0, o);
      const iv = data.slice(o, o + IV_LEN[m]);
      const ct = data.slice(o + IV_LEN[m]);
      if (iv.length !== IV_LEN[m] || !ct.length) return null;
      return { m, bytes, kdf, iterations, salt, header, iv, ct };
    }

    const describe = (m, bytes) => `AES-${bytes * 8}-${m.toUpperCase()}`;

    // ---------- AES encrypt / decrypt ----------
    async function aesEncrypt(text) {
      const { m, bytes } = aesParts();
      const kdf = val('encKeyType') === 'pass';
      const separate = val('encFormat') === 'raw';
      let iterations = DEFAULT_ITER;
      let salt = kdf ? randomBytes(16) : null;
      let iv = randomBytes(IV_LEN[m]);
      if (separate) {
        // Use the IV/salt the user typed, or fill in fresh random ones.
        const ivIn = $('#encIV').value.trim();
        if (ivIn) {
          iv = fromHex(ivIn);
          if (!iv || iv.length !== IV_LEN[m]) return fail(`The IV must be ${IV_LEN[m] * 2} hex characters for ${m.toUpperCase()}.`, $('#encIV'));
        }
        if (kdf) {
          const sIn = $('#encSalt').value.trim();
          if (sIn) { salt = fromHex(sIn); if (!salt || salt.length < 8) return fail('The salt must be at least 16 hex characters.', $('#encSalt')); }
          iterations = Number($('#encIter').value);
          if (!Number.isInteger(iterations) || iterations < 1000 || iterations > MAX_ITER) return fail('Rounds must be a whole number from 1,000 to 10,000,000.', $('#encIter'));
        }
      }
      const k = await getKey(m, bytes, salt, iterations);
      if (k.error) return fail(k.error, k.field);
      const header = separate ? null : buildHeader(m, bytes, kdf, iterations, salt);
      const ct = new Uint8Array(await crypto.subtle.encrypt(params(m, iv, header), k.key, te.encode(text)));
      if (separate) {
        $('#encIV').value = toHex(iv);
        if (kdf) { $('#encSalt').value = toHex(salt); $('#encIter').value = String(iterations); }
        const reuse = $('#encIV').dataset.typed === '1' && m !== 'cbc';
        return done(encode(ct), `${describe(m, bytes)}. Keep the IV${kdf ? ', salt and rounds' : ''} from Advanced: you need ${kdf ? 'them' : 'it'} to decrypt.${reuse ? ' Never reuse an IV with the same key in GCM or CTR mode.' : ''}`);
      }
      return done(encode(concat(header, iv, ct)), `${describe(m, bytes)}${kdf ? `, key from your password (${DEFAULT_ITER.toLocaleString('en-US')} rounds)` : ', your raw key'}. ${ct.length} bytes of ciphertext.`);
    }

    async function aesDecrypt(input) {
      const data = decodeAny(input);
      if (!data) return fail('This isn’t valid Base64 or hex.', $('#encIn'));
      let m, bytes, iv, ct, header = null, salt = null, iterations = 0, kdf = val('encKeyType') === 'pass';
      if (val('encFormat') === 'bundle') {
        const b = parseBundle(data);
        if (!b) return fail('This doesn’t look like text encrypted by this tool. If it came from elsewhere, open Advanced and choose Separate IV.', $('#encIn'));
        ({ m, bytes, iv, ct, header, salt, iterations } = b);
        if (b.kdf !== kdf) {
          // Follow what the data says, and switch the key type to match.
          kdf = b.kdf;
          root.querySelector(`input[name="encKeyType"][value="${kdf ? 'pass' : 'raw'}"]`).checked = true;
          refresh();
          if (kdf ? !$('#encPass').value : !$('#encRaw').value.trim()) {
            return fail(`This was encrypted with ${kdf ? 'a password' : 'a raw key'}. Enter it above, then tap Decrypt.`);
          }
        }
        if (kdf && (iterations < 1000 || iterations > MAX_ITER)) return fail('The data asks for an unsafe number of PBKDF2 rounds, so it was not decrypted.');
        $('#encAlg').value = `${m}-${bytes * 8}`;
        refresh();
        if (m !== 'gcm') header = null;
      } else {
        ({ m, bytes } = aesParts());
        iv = fromHex($('#encIV').value);
        if (!iv || iv.length !== IV_LEN[m]) return fail(`Enter the IV in Advanced: ${IV_LEN[m] * 2} hex characters for ${m.toUpperCase()}.`, $('#encIV'));
        ct = data;
        if (kdf) {
          salt = fromHex($('#encSalt').value);
          if (!salt) return fail('Enter the salt (hex) in Advanced.', $('#encSalt'));
          iterations = Number($('#encIter').value);
          if (!Number.isInteger(iterations) || iterations < 1 || iterations > MAX_ITER) return fail('Enter the PBKDF2 rounds in Advanced.', $('#encIter'));
        }
      }
      const k = await getKey(m, bytes, salt, iterations);
      if (k.error) return fail(k.error, k.field);
      let pt;
      try {
        pt = new Uint8Array(await crypto.subtle.decrypt(params(m, iv, header), k.key, ct));
      } catch {
        return fail(m === 'gcm'
          ? 'Couldn’t decrypt: wrong password or key, or the encrypted text was changed.'
          : 'Couldn’t decrypt: wrong password or key, or damaged data.');
      }
      const r = utf8(pt);
      const what = `${describe(m, bytes)}${kdf ? ', password' : ', raw key'}`;
      if (!r.ok) {
        return done(r.text, m === 'ctr'
          ? `Decrypted (${what}), but the result isn’t text, so it’s shown as hex. CTR can’t detect a wrong key: check your password or key.`
          : `Decrypted (${what}). The result isn’t UTF-8 text, so it’s shown as hex.`, true);
      }
      return done(r.text, `Decrypted with ${what}.`);
    }

    // ---------- Classic ciphers ----------
    function caesar(text, shift) {
      return text.replace(/[a-z]/gi, (c) => {
        const b = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - b + shift) % 26 + 26) % 26 + b);
      });
    }
    function vigenere(text, key, dir) {
      const ks = key.toUpperCase().replace(/[^A-Z]/g, '');
      let i = 0;
      return text.replace(/[a-z]/gi, (c) => {
        const b = c <= 'Z' ? 65 : 97;
        const s = (ks.charCodeAt(i++ % ks.length) - 65) * dir;
        return String.fromCharCode(((c.charCodeAt(0) - b + s) % 26 + 26) % 26 + b);
      });
    }
    const xor = (data, key) => data.map((b, i) => b ^ key[i % key.length]);

    function classic(input) {
      const a = alg();
      const dec = mode() === 'dec';
      const keyIn = $('#encClassic');
      const key = keyIn.value;
      if (a === 'caesar') {
        const n = Number(key.trim());
        if (!/^-?\d+$/.test(key.trim())) return fail('Enter a whole number to shift by, like 3.', keyIn);
        return done(caesar(input, dec ? -n : n), `Shifted letters by ${dec ? -n : n}. Anyone can undo this by trying all 25 shifts.`);
      }
      if (a === 'vigenere') {
        if (!/[a-z]/i.test(key)) return fail('Enter a key word made of letters.', keyIn);
        return done(vigenere(input, key, dec ? -1 : 1), 'Only letters change; spaces, digits and punctuation stay as they are.');
      }
      if (!key) return fail('Enter a key.', keyIn);
      const kb = te.encode(key);
      if (!dec) return done(encode(xor(te.encode(input), kb)), `XOR with a ${kb.length}-byte repeating key. Easy to break; use AES for real secrets.`);
      const data = decodeAny(input);
      if (!data) return fail('XOR output is Base64 or hex. This isn’t valid Base64 or hex.', $('#encIn'));
      const r = utf8(xor(data, kb));
      return done(r.text, r.ok ? 'Decrypted with XOR.' : 'The result isn’t text, so it’s shown as hex. Check the key.', !r.ok);
    }

    // ---------- Output ----------
    function fail(msg, field) {
      if (field) field.classList.add('invalid');
      outText = '';
      outEl.textContent = '';
      outCopy.disabled = true;
      $('#encFlip').disabled = true;
      PK.setStatus(status, msg, true);
      return false;
    }
    function done(text, msg, warn = false) {
      outText = text;
      outEl.textContent = text;
      outCopy.disabled = false;
      $('#encFlip').disabled = false;
      PK.setStatus(status, msg, false);
      status.classList.toggle('enc-warn', warn);
      return true;
    }

    let busy = false;
    async function run() {
      if (busy) return;
      root.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
      status.classList.remove('enc-warn');
      const input = $('#encIn').value;
      if (!input) { fail(mode() === 'enc' ? 'Type some text to encrypt.' : 'Paste the encrypted text.', $('#encIn')); return; }
      if (!isAES()) { classic(input); return; }
      if (!(window.crypto && crypto.subtle)) {
        fail('AES needs a secure (https) connection, where your browser’s Web Crypto is available.');
        return;
      }
      busy = true;
      const go = $('#encGo');
      go.disabled = true;
      PK.setStatus(status, val('encKeyType') === 'pass' ? 'Working… (making the key from your password takes a moment)' : 'Working…');
      try {
        await (mode() === 'enc' ? aesEncrypt(input) : aesDecrypt(input.trim()));
      } catch (err) {
        fail(`Something went wrong: ${err.message || err.name}`);
      } finally {
        busy = false;
        go.disabled = false;
      }
    }

    // ---------- UI state ----------
    function refresh() {
      const enc = mode() === 'enc';
      const aes = isAES();
      const a = alg();
      const pass = val('encKeyType') === 'pass';
      const sep = val('encFormat') === 'raw';
      root.querySelectorAll('.enc-aes-only').forEach((el) => { el.hidden = !aes; });
      $('#encPassField').hidden = !aes || !pass;
      $('#encRawField').hidden = !aes || pass;
      $('#encClassicField').hidden = aes;
      $('#encRawParams').hidden = !sep;
      $('#encSaltRow').hidden = !pass;
      $('#encGo').querySelector('span').textContent = enc ? 'Encrypt' : 'Decrypt';
      $('#encInLabel').textContent = enc ? 'Text to encrypt' : 'Encrypted text';
      $('#encIn').placeholder = enc ? 'Type or paste text…' : 'Paste the encrypted text…';
      $('#encOutLabel').textContent = enc ? 'Encrypted' : 'Decrypted';
      const notes = {
        gcm: 'Recommended. Detects a wrong key and any change to the encrypted text.',
        cbc: 'Hides the text but can’t detect changes. Prefer GCM unless you need CBC to match another system.',
        ctr: 'Hides the text but can’t detect changes or a wrong key. Prefer GCM unless you need CTR.',
        caesar: 'Not secure. Shifts each letter along the alphabet.',
        vigenere: 'Not secure. Shifts each letter by the matching letter of a key word.',
        xor: 'Not secure with a short key. Output is Base64 or hex.',
      };
      const am = aes ? aesParts().m : a;
      const nAlg = $('#encAlgNote');
      PK.setStatus(nAlg, notes[am]);
      nAlg.classList.toggle('enc-warn', !aes);
      if (aes) {
        const { m, bytes } = aesParts();
        $('#encRaw').placeholder = `${bytes * 2} hex characters`;
        const raw = $('#encRaw').value.replace(/\s+/g, '');
        $('#encRawHint').textContent = raw ? `${raw.length} / ${bytes * 2}` : `${bytes * 8}-bit`;
        $('#encIVHint').textContent = `${IV_LEN[m] * 2} hex chars`;
        $('#encFormatNote').textContent = sep
          ? `For working with other tools: the ciphertext alone, with the IV${pass ? ', salt and rounds' : ''} kept separately. ${enc ? 'Leave the IV empty to make a random one.' : ''}`
          : `Recommended: one piece of text holding the algorithm, ${pass ? 'salt, ' : ''}IV and ciphertext.${enc ? '' : ' The algorithm is read from it.'}`;
      } else {
        const labels = { caesar: ['Shift (1–25)', '3'], vigenere: ['Key word', 'LEMON'], xor: ['Key', 'any text'] };
        $('#encClassicLabel').textContent = labels[a][0];
        $('#encClassic').placeholder = labels[a][1];
        $('#encClassic').inputMode = a === 'caesar' ? 'numeric' : 'text';
      }
      const pw = $('#encPass').value;
      $('#encPassHint').textContent = !pw ? '' : pw.length < 8 ? 'too short' : pw.length < 12 ? 'okay' : 'good length';
    }

    root.addEventListener('change', (e) => {
      if (e.target.name === 'encMode') {
        outText = ''; outEl.textContent = ''; outCopy.disabled = true; $('#encFlip').disabled = true;
        PK.setStatus(status, 'Everything happens on this device. Your text, password and key are never sent anywhere.');
      }
      refresh();
    });
    root.addEventListener('input', (e) => {
      e.target.classList.remove('invalid');
      if (e.target.id === 'encIV') e.target.dataset.typed = e.target.value.trim() ? '1' : '';
      if (['encPass', 'encRaw'].includes(e.target.id)) refresh();
    });
    $('#encPassShow').addEventListener('click', (e) => {
      const show = $('#encPass').type === 'password';
      $('#encPass').type = show ? 'text' : 'password';
      e.currentTarget.textContent = show ? 'Hide' : 'Show';
      e.currentTarget.setAttribute('aria-pressed', String(show));
    });
    $('#encGen').addEventListener('click', () => {
      $('#encRaw').value = toHex(randomBytes(aesParts().bytes));
      $('#encRaw').classList.remove('invalid');
      refresh();
      PK.setStatus(status, 'Made a random key. Copy it and keep it safe: you need it to decrypt.');
    });
    $('#encGo').addEventListener('click', run);
    $('#encIn').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
    $('#encClear').addEventListener('click', () => {
      $('#encIn').value = '';
      outText = ''; outEl.textContent = ''; outCopy.disabled = true; $('#encFlip').disabled = true;
      PK.setStatus(status, 'Everything happens on this device. Your text, password and key are never sent anywhere.');
    });
    // Round trip: put the result in the input and switch mode.
    $('#encFlip').addEventListener('click', () => {
      if (!outText) return;
      $('#encIn').value = outText;
      const next = mode() === 'enc' ? 'dec' : 'enc';
      root.querySelector(`input[name="encMode"][value="${next}"]`).checked = true;
      outText = ''; outEl.textContent = ''; outCopy.disabled = true; $('#encFlip').disabled = true;
      refresh();
      PK.setStatus(status, `Ready to ${next === 'dec' ? 'decrypt' : 'encrypt'}. Tap ${next === 'dec' ? 'Decrypt' : 'Encrypt'}.`);
    });

    refresh();
  },
});
