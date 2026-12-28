// Local price next to the USD price on the static guide pages: "$19.99 · ≈ ₹1,140".
// Same country guess (time zone first), PPP country tiers (TIER_LOW/TIER_MID) and cached rates (localStorage tx_rates)
// as the app (src/currency.ts), so developing-market visitors on SEO pages see their real localized price.
(function () {
  var els = document.querySelectorAll('[data-usd]')
  if (!els.length) return
  var TZ = { 'Asia/Kolkata': ['IN', 'INR'], 'Asia/Calcutta': ['IN', 'INR'], 'Asia/Karachi': ['PK', 'PKR'], 'Asia/Dhaka': ['BD', 'BDT'],
    'Asia/Jakarta': ['ID', 'IDR'], 'Asia/Makassar': ['ID', 'IDR'], 'Asia/Jayapura': ['ID', 'IDR'], 'Asia/Pontianak': ['ID', 'IDR'],
    'Asia/Ho_Chi_Minh': ['VN', 'VND'], 'Asia/Saigon': ['VN', 'VND'], 'Asia/Bangkok': ['TH', 'THB'], 'Asia/Manila': ['PH', 'PHP'],
    'Asia/Kuala_Lumpur': ['MY', 'MYR'], 'Europe/Istanbul': ['TR', 'TRY'], 'Africa/Cairo': ['EG', 'EGP'], 'Africa/Lagos': ['NG', 'NGN'],
    'Africa/Nairobi': ['KE', 'KES'], 'Africa/Accra': ['GH', 'GHS'], 'Africa/Johannesburg': ['ZA', 'ZAR'], 'Africa/Casablanca': ['MA', 'MAD'],
    'Africa/Algiers': ['DZ', 'DZD'], 'Asia/Riyadh': ['SA', 'SAR'], 'Asia/Dubai': ['AE', 'AED'], 'Asia/Kathmandu': ['NP', 'NPR'],
    'Asia/Colombo': ['LK', 'LKR'], 'America/Sao_Paulo': ['BR', 'BRL'], 'America/Fortaleza': ['BR', 'BRL'], 'America/Recife': ['BR', 'BRL'],
    'America/Manaus': ['BR', 'BRL'], 'America/Bahia': ['BR', 'BRL'], 'America/Belem': ['BR', 'BRL'], 'America/Mexico_City': ['MX', 'MXN'],
    'America/Monterrey': ['MX', 'MXN'], 'America/Bogota': ['CO', 'COP'], 'America/Lima': ['PE', 'PEN'], 'America/Argentina/Buenos_Aires': ['AR', 'ARS'],
    'America/Santiago': ['CL', 'CLP'], 'Europe/Moscow': ['RU', 'RUB'], 'Europe/Kyiv': ['UA', 'UAH'], 'Europe/Kiev': ['UA', 'UAH'],
    'Europe/London': ['GB', 'GBP'], 'Europe/Berlin': ['DE', 'EUR'], 'Europe/Paris': ['FR', 'EUR'], 'Europe/Madrid': ['ES', 'EUR'],
    'Europe/Rome': ['IT', 'EUR'], 'Europe/Amsterdam': ['NL', 'EUR'], 'Europe/Warsaw': ['PL', 'PLN'], 'Europe/Bucharest': ['RO', 'RON'],
    'Asia/Tokyo': ['JP', 'JPY'], 'Asia/Seoul': ['KR', 'KRW'], 'Asia/Taipei': ['TW', 'TWD'], 'Asia/Shanghai': ['CN', 'CNY'],
    'Asia/Hong_Kong': ['HK', 'HKD'], 'Asia/Singapore': ['SG', 'SGD'], 'Asia/Tashkent': ['UZ', 'UZS'], 'Asia/Almaty': ['KZ', 'KZT'] }
  var LOW = { IN:1, PK:1, BD:1, ID:1, PH:1, VN:1, NG:1, EG:1, NP:1, LK:1, GH:1, TZ:1, UG:1, ET:1, MM:1, KH:1, UZ:1, DZ:1, TN:1, ZW:1, ZM:1, SN:1, CM:1, CI:1, RW:1 }
  var MID = { BR:1, MX:1, TR:1, TH:1, ZA:1, CO:1, AR:1, PE:1, MY:1, PL:1, RO:1, UA:1, KE:1, MA:1, CL:1, EC:1, CR:1, DO:1, GT:1, KZ:1, AZ:1, GE:1, RS:1, BG:1, HU:1, CZ:1, SK:1, HR:1, GR:1, JO:1 }
  var PPP = { '12.99': [11.99, 8.99], '14.99': [13.99, 11.99], '24.99': [22.99, 16.99], '19.99': [16.99, 12.99], '29.99': [24.99, 18.99], '59.99': [49.99, 34.99] }
  var info, zone
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; info = TZ[zone] } catch (e) { return }
  // Visitors travelling abroad may have a different billing country.
  if (/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise)|Pacific\/Honolulu)$/.test(zone)) {
    var us = { '19.99': '$10.99', '29.99': '$13.80', '59.99': '$23.00' }
    els.forEach(function (el) {
      var price = us[el.getAttribute('data-usd')]
      if (price) el.textContent = 'US ' + price
    })
    return
  }
  if (!info) return
  var cc = info[0], cur = info[1]
  function pppUsd(raw) {
    var row = PPP[raw.toFixed(2)]
    if (!row) return raw
    return LOW[cc] ? row[1] : MID[cc] ? row[0] : raw
  }
  function show(rates) {
    var rate = rates && rates[cur]
    if (!rate) return
    els.forEach(function (el) {
      var raw = parseFloat(el.getAttribute('data-usd'))
      if (!raw) return
      var usd = pppUsd(raw)
      var v = usd * rate
      var step = v >= 1000 ? Math.pow(10, Math.floor(Math.log10(v)) - 1) : v >= 100 ? 10 : 1
      var n = (usd < raw ? Math.ceil(v / step) : Math.round(v / step)) * step
      var s
      try { s = new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n) } catch (e) { return }
      var span = document.createElement('span')
      span.className = 'local'
      span.textContent = '≈ ' + s
      el.appendChild(span)
    })
  }
  try {
    var c = JSON.parse(localStorage.getItem('tx_rates') || 'null')
    if (c && Date.now() - c.at < 86400000) return show(c.rates)
  } catch (e) { /* ignore */ }
  fetch('https://open.er-api.com/v6/latest/USD').then(function (r) { return r.json() }).then(function (j) {
    if (!j || j.result !== 'success') return
    try { localStorage.setItem('tx_rates', JSON.stringify({ at: Date.now(), rates: j.rates })) } catch (e) { /* ignore */ }
    show(j.rates)
  }).catch(function () {})
})()
