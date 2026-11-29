PK.register({
  id: 'units',
  title: 'Unit Converter',
  desc: 'Convert length, weight, temperature, volume, speed, data and more.',
  icon: 'i-ruler',
  category: 'Convert & Format',
  keywords: 'unit converter length distance weight mass temperature volume area speed time data storage pressure energy angle fuel metric imperial',
  html: `
    <div class="card">
      <div class="field">
        <label class="field-label" for="unCat">Measure</label>
        <select class="input" id="unCat"></select>
      </div>
      <div class="un-pair">
        <div class="field">
          <label class="field-label" for="unFromVal">From</label>
          <input class="input mono-in" id="unFromVal" inputmode="decimal" autocomplete="off" spellcheck="false" value="1">
          <select class="input" id="unFrom" aria-label="From unit"></select>
        </div>
        <button class="btn btn-ghost btn-sm un-swap" id="unSwap" type="button" aria-label="Swap units" title="Swap units">⇄</button>
        <div class="field">
          <label class="field-label" for="unToVal">To</label>
          <input class="input mono-in" id="unToVal" inputmode="decimal" autocomplete="off" spellcheck="false">
          <select class="input" id="unTo" aria-label="To unit"></select>
        </div>
      </div>
      <div class="un-sum">
        <output id="unSum"></output>
        ${PK.copyButton()}
      </div>
      <p class="status" id="unStatus"></p>
    </div>

    <div class="card">
      <div class="card-title" id="unAllTitle">All units</div>
      <div class="out-list" id="unAll"></div>
    </div>`,

  init(root, $) {
    // Each unit is a factor to the category's base unit, or a pair of
    // functions for units that aren't simple multiples (temperature, fuel).
    const lin = (f) => ({ to: (v) => v * f, from: (v) => v / f });
    const CATS = [
      { id: 'length', name: 'Length', def: ['m', 'ft'], units: [
        ['nm', 'Nanometres', 1e-9], ['um', 'Micrometres (µm)', 1e-6], ['mm', 'Millimetres', 1e-3], ['cm', 'Centimetres', 1e-2],
        ['m', 'Metres', 1], ['km', 'Kilometres', 1e3], ['in', 'Inches', 0.0254], ['ft', 'Feet', 0.3048],
        ['yd', 'Yards', 0.9144], ['mi', 'Miles', 1609.344], ['nmi', 'Nautical miles', 1852]] },
      { id: 'mass', name: 'Weight and mass', def: ['kg', 'lb'], units: [
        ['mg', 'Milligrams', 1e-6], ['g', 'Grams', 1e-3], ['kg', 'Kilograms', 1], ['t', 'Tonnes', 1e3],
        ['oz', 'Ounces', 0.028349523125], ['lb', 'Pounds', 0.45359237], ['st', 'Stone', 6.35029318],
        ['ust', 'US tons', 907.18474], ['ukt', 'UK (long) tons', 1016.0469088]] },
      { id: 'temp', name: 'Temperature', def: ['c', 'f'], units: [
        ['c', 'Celsius (°C)', { to: (v) => v, from: (v) => v }],
        ['f', 'Fahrenheit (°F)', { to: (v) => (v - 32) * 5 / 9, from: (v) => v * 9 / 5 + 32 }],
        ['k', 'Kelvin (K)', { to: (v) => v - 273.15, from: (v) => v + 273.15 }]] },
      { id: 'volume', name: 'Volume', def: ['l', 'usgal'], units: [
        ['ml', 'Millilitres', 1e-3], ['l', 'Litres', 1], ['m3', 'Cubic metres', 1e3], ['cm3', 'Cubic centimetres', 1e-3],
        ['in3', 'Cubic inches', 0.016387064], ['ft3', 'Cubic feet', 28.316846592],
        ['tsp', 'Teaspoons (US)', 0.00492892159375], ['tbsp', 'Tablespoons (US)', 0.01478676478125],
        ['usfloz', 'Fluid ounces (US)', 0.0295735295625], ['cup', 'Cups (US)', 0.2365882365],
        ['uspt', 'Pints (US)', 0.473176473], ['usqt', 'Quarts (US)', 0.946352946], ['usgal', 'Gallons (US)', 3.785411784],
        ['ukfloz', 'Fluid ounces (UK)', 0.0284130625], ['ukpt', 'Pints (UK)', 0.56826125], ['ukgal', 'Gallons (UK)', 4.54609]] },
      { id: 'area', name: 'Area', def: ['m2', 'ft2'], units: [
        ['mm2', 'Square millimetres', 1e-6], ['cm2', 'Square centimetres', 1e-4], ['m2', 'Square metres', 1],
        ['ha', 'Hectares', 1e4], ['km2', 'Square kilometres', 1e6], ['in2', 'Square inches', 0.00064516],
        ['ft2', 'Square feet', 0.09290304], ['yd2', 'Square yards', 0.83612736], ['ac', 'Acres', 4046.8564224],
        ['mi2', 'Square miles', 2589988.110336]] },
      { id: 'speed', name: 'Speed', def: ['kmh', 'mph'], units: [
        ['ms', 'Metres per second', 1], ['kmh', 'Kilometres per hour', 1 / 3.6], ['mph', 'Miles per hour', 0.44704],
        ['kn', 'Knots', 1852 / 3600], ['fts', 'Feet per second', 0.3048]] },
      { id: 'time', name: 'Time', def: ['h', 'min'], units: [
        ['ns', 'Nanoseconds', 1e-9], ['us', 'Microseconds (µs)', 1e-6], ['ms', 'Milliseconds', 1e-3], ['s', 'Seconds', 1],
        ['min', 'Minutes', 60], ['h', 'Hours', 3600], ['d', 'Days', 86400], ['wk', 'Weeks', 604800],
        ['mo', 'Months (average)', 2629746], ['yr', 'Years (average)', 31556952]] },
      { id: 'data', name: 'Digital storage', def: ['gb', 'gib'], units: [
        ['bit', 'Bits', 1 / 8], ['b', 'Bytes', 1], ['kb', 'Kilobytes (kB, 1000)', 1e3], ['mb', 'Megabytes (MB)', 1e6],
        ['gb', 'Gigabytes (GB)', 1e9], ['tb', 'Terabytes (TB)', 1e12], ['kib', 'Kibibytes (KiB, 1024)', 1024],
        ['mib', 'Mebibytes (MiB)', 1024 ** 2], ['gib', 'Gibibytes (GiB)', 1024 ** 3], ['tib', 'Tebibytes (TiB)', 1024 ** 4],
        ['kbit', 'Kilobits', 125], ['mbit', 'Megabits', 125e3], ['gbit', 'Gigabits', 125e6]] },
      { id: 'pressure', name: 'Pressure', def: ['bar', 'psi'], units: [
        ['pa', 'Pascals', 1], ['kpa', 'Kilopascals', 1e3], ['hpa', 'Hectopascals (mbar)', 100], ['bar', 'Bar', 1e5],
        ['psi', 'Pounds per sq inch (psi)', 6894.757293168361], ['atm', 'Atmospheres', 101325],
        ['mmhg', 'Millimetres of mercury', 133.322387415], ['inhg', 'Inches of mercury', 3386.389]] },
      { id: 'energy', name: 'Energy', def: ['kcal', 'kj'], units: [
        ['j', 'Joules', 1], ['kj', 'Kilojoules', 1e3], ['cal', 'Calories', 4.184], ['kcal', 'Kilocalories (food Calories)', 4184],
        ['wh', 'Watt-hours', 3600], ['kwh', 'Kilowatt-hours', 3.6e6], ['btu', 'BTU', 1055.05585262], ['ev', 'Electronvolts', 1.602176634e-19]] },
      { id: 'angle', name: 'Angle', def: ['deg', 'rad'], units: [
        ['deg', 'Degrees', 1], ['rad', 'Radians', 180 / Math.PI], ['grad', 'Gradians', 0.9], ['turn', 'Turns', 360],
        ['arcmin', 'Arcminutes', 1 / 60], ['arcsec', 'Arcseconds', 1 / 3600]] },
      { id: 'fuel', name: 'Fuel economy', def: ['l100', 'usmpg'], units: [
        // Base: kilometres per litre. L/100 km is the reciprocal.
        ['kml', 'Kilometres per litre', 1],
        ['l100', 'Litres per 100 km', { to: (v) => 100 / v, from: (v) => 100 / v }],
        ['usmpg', 'Miles per gallon (US)', 1.609344 / 3.785411784],
        ['ukmpg', 'Miles per gallon (UK)', 1.609344 / 4.54609]] },
    ];
    CATS.forEach((c) => {
      c.units = c.units.map(([id, name, f]) => ({ id, name, ...(typeof f === 'number' ? lin(f) : f) }));
    });

    const cat = $('#unCat'), from = $('#unFrom'), to = $('#unTo');
    const fromVal = $('#unFromVal'), toVal = $('#unToVal');
    const status = $('#unStatus');
    cat.innerHTML = CATS.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');

    const num = (s) => {
      const t = String(s).replace(/[\s,_]/g, '');
      return t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? NaN : Number(t);
    };
    const clean = (v) => Number(v.toPrecision(12));
    // For reading: grouped digits, or scientific for very large/small values.
    const show = (v) => {
      const a = Math.abs(v);
      if (a !== 0 && (a >= 1e15 || a < 1e-6)) return v.toExponential(6).replace(/\.?0+e/, 'e');
      return v.toLocaleString('en-US', { maximumFractionDigits: 12 });
    };
    // For input boxes: no grouping, so it stays easy to edit.
    const plain = (v) => String(clean(v));

    const curCat = () => CATS.find((c) => c.id === cat.value);
    const unit = (id) => curCat().units.find((u) => u.id === id);
    // Symbols for the summary line; anything missing uses its lower-case name.
    const SYM = {
      length: { nm: 'nm', um: 'µm', mm: 'mm', cm: 'cm', m: 'm', km: 'km', in: 'in', ft: 'ft', yd: 'yd', mi: 'mi', nmi: 'nmi' },
      mass: { mg: 'mg', g: 'g', kg: 'kg', t: 't', oz: 'oz', lb: 'lb', st: 'st', ust: 'US tons', ukt: 'UK tons' },
      temp: { c: '°C', f: '°F', k: 'K' },
      volume: { ml: 'mL', l: 'L', m3: 'm³', cm3: 'cm³', in3: 'in³', ft3: 'ft³', tsp: 'tsp', tbsp: 'tbsp', usfloz: 'US fl oz', cup: 'cups', uspt: 'US pt', usqt: 'US qt', usgal: 'US gal', ukfloz: 'UK fl oz', ukpt: 'UK pt', ukgal: 'UK gal' },
      area: { mm2: 'mm²', cm2: 'cm²', m2: 'm²', ha: 'ha', km2: 'km²', in2: 'in²', ft2: 'ft²', yd2: 'yd²', ac: 'acres', mi2: 'mi²' },
      speed: { ms: 'm/s', kmh: 'km/h', mph: 'mph', kn: 'kn', fts: 'ft/s' },
      time: { ns: 'ns', us: 'µs', ms: 'ms', s: 's', min: 'min', h: 'h', d: 'days', wk: 'weeks', mo: 'months', yr: 'years' },
      data: { bit: 'bits', b: 'B', kb: 'kB', mb: 'MB', gb: 'GB', tb: 'TB', kib: 'KiB', mib: 'MiB', gib: 'GiB', tib: 'TiB', kbit: 'kbit', mbit: 'Mbit', gbit: 'Gbit' },
      pressure: { pa: 'Pa', kpa: 'kPa', hpa: 'hPa', bar: 'bar', psi: 'psi', atm: 'atm', mmhg: 'mmHg', inhg: 'inHg' },
      energy: { j: 'J', kj: 'kJ', cal: 'cal', kcal: 'kcal', wh: 'Wh', kwh: 'kWh', btu: 'BTU', ev: 'eV' },
      angle: { deg: '°', rad: 'rad', grad: 'grad', turn: 'turns', arcmin: '′', arcsec: '″' },
      fuel: { kml: 'km/L', l100: 'L/100 km', usmpg: 'mpg (US)', ukmpg: 'mpg (UK)' },
    };
    const short = (u) => (SYM[curCat().id] || {})[u.id] || u.name.toLowerCase();

    function fillUnits(defaults) {
      const opts = curCat().units.map((u) => `<option value="${u.id}">${u.name}</option>`).join('');
      from.innerHTML = opts;
      to.innerHTML = opts;
      [from.value, to.value] = defaults || curCat().def;
    }

    function convert(v, a, b) {
      const r = unit(b).from(unit(a).to(v));
      return Number.isFinite(r) ? clean(r) : NaN;
    }

    let summary = '';
    function update(source = 'from') {
      const [srcIn, dstIn, a, b] = source === 'from' ? [fromVal, toVal, from.value, to.value] : [toVal, fromVal, to.value, from.value];
      srcIn.classList.remove('invalid');
      dstIn.classList.remove('invalid');
      const v = num(srcIn.value);
      const copy = root.querySelector('.un-sum [data-copy]');
      if (!srcIn.value.trim() || !Number.isFinite(v)) {
        dstIn.value = '';
        $('#unSum').textContent = '';
        copy.disabled = true;
        if (srcIn.value.trim()) srcIn.classList.add('invalid');
        PK.setStatus(status, srcIn.value.trim() ? 'Enter a number, like 12.5 or 1,200.' : '', !!srcIn.value.trim());
        renderAll(NaN);
        return;
      }
      const r = convert(v, a, b);
      dstIn.value = Number.isFinite(r) ? plain(r) : '';
      const fv = num(fromVal.value), tv = num(toVal.value);
      const uf = unit(from.value), ut = unit(to.value);
      if (Number.isFinite(fv) && Number.isFinite(tv)) {
        summary = `${show(fv)} ${short(uf)} = ${show(tv)} ${short(ut)}`;
        $('#unSum').textContent = summary;
        copy.disabled = false;
        // A worked hint for linear units: what one of the source unit is.
        const one = convert(1, from.value, to.value);
        const note = curCat().id === 'temp' && fv < -273.15 && from.value === 'c' ? 'That’s below absolute zero.'
          : (curCat().id === 'temp' || curCat().id === 'fuel' || !Number.isFinite(one) || fv === 1) ? '' : `1 ${short(uf)} = ${show(one)} ${short(ut)}`;
        PK.setStatus(status, note);
      } else {
        $('#unSum').textContent = '';
        copy.disabled = true;
        PK.setStatus(status, curCat().id === 'fuel' ? 'Zero can’t be converted between these fuel units.' : '', curCat().id === 'fuel');
      }
      renderAll(fv);
    }

    let allValues = [];
    function renderAll(v) {
      const c = curCat();
      $('#unAllTitle').textContent = Number.isFinite(v) ? `${show(v)} ${short(unit(from.value))} in every unit` : 'All units';
      allValues = c.units.map((u) => (Number.isFinite(v) ? convert(v, from.value, u.id) : NaN));
      $('#unAll').innerHTML = c.units.map((u, i) =>
        `<div class="out-row${u.id === from.value ? ' un-current' : ''}"><span class="out-name">${u.name}</span>` +
        `<span class="out-val">${Number.isFinite(allValues[i]) ? show(allValues[i]) : ''}</span>${PK.copyButton()}</div>`).join('');
      $('#unAll').querySelectorAll('[data-copy]').forEach((btn, i) => {
        btn.disabled = !Number.isFinite(allValues[i]);
        PK.setupCopy(btn, () => plain(allValues[i]));
      });
    }

    PK.setupCopy(root.querySelector('.un-sum [data-copy]'), () => summary);
    cat.addEventListener('change', () => {
      fillUnits();
      if (cat.value === 'temp' && fromVal.value.trim() === '1') fromVal.value = '20';
      update('from');
    });
    from.addEventListener('change', () => update('from'));
    to.addEventListener('change', () => update('from'));
    fromVal.addEventListener('input', () => update('from'));
    toVal.addEventListener('input', () => update('to'));
    $('#unSwap').addEventListener('click', () => {
      [from.value, to.value] = [to.value, from.value];
      fromVal.value = toVal.value || fromVal.value;
      update('from');
    });

    fillUnits();
    update('from');
  },
});
