(() => {
  'use strict';
  const { asset, path, matchTitle, stationArt, cinematicHero, gamePicker, mountHero, mountPicker } =
    window.Maxplay;
  const games = [
    {
      id: 'ps5',
      name: 'PS5 Gaming',
      category: 'Console',
      copy: 'Pick a side in FIFA, step into the WWE ring, or explore the streets of GTA.',
      prices: { 30: 75, 60: 140 },
      resources: ['PS5 A'],
    },
    {
      id: 'psvr',
      name: 'PSVR2 + PS5',
      category: 'VR',
      copy: 'Put on the headset and take your place inside the game.',
      prices: { 30: 120, 60: 200 },
      resources: ['PS5 A', 'PSVR2 headset'],
    },
    {
      id: 'racing',
      name: 'PS5 + Steering Wheel',
      category: 'Racing',
      copy: 'Take the wheel for a half-hour sprint or settle in for a full racing session.',
      prices: { 30: 120, 60: 200 },
      resources: ['PS5 A', 'Racing wheel'],
    },
    {
      id: 'ultimate',
      name: 'The Ultimate Combo',
      category: 'Racing',
      copy: 'PS5, steering wheel and PSVR2 together for a race from the driver’s seat.',
      prices: { 30: 175, 60: 300 },
      resources: ['PS5 A', 'Racing wheel', 'PSVR2 headset'],
    },
    {
      id: 'quest',
      name: 'Meta Quest VR',
      category: 'VR',
      copy: 'Step into a wireless VR session with the Meta Quest headset.',
      prices: { 30: 120, 60: 200 },
      resources: ['Meta Quest'],
    },
    {
      id: 'pool',
      name: '8-Ball Pool',
      category: 'Table games',
      copy: 'Bring a friend, pick your shot and take turns at the pool table.',
      prices: { 30: 60, 60: 100 },
      per: true,
      resources: ['Pool table'],
    },
    {
      id: 'tennis',
      name: 'Table Tennis',
      category: 'Table games',
      copy: 'Grab a paddle and book an hour at the table with your playing partner.',
      prices: { 60: 50 },
      per: true,
      resources: ['Table tennis table'],
    },
  ];
  const main = document.querySelector('main'),
    byId = (id) => games.find((g) => g.id === id);
  const instagram = 'https://www.instagram.com/maxplaygamingzone/',
    pin = 'https://maps.app.goo.gl/7zP3oUWbuZ2fnhbo7';
  const embed =
    'https://www.google.com/maps?q=MAX+PLAY+Gaming+Zone+Gopegarh+Midnapore&output=embed';
  const directions =
    'https://www.google.com/maps/dir/?api=1&destination=22.4183891%2C87.2903691&destination_place_id=ChIJAbx-f4BdHToRsk-YuxGvOh8';
  const review = 'https://g.page/r/CbJPmLsRrzofEBE/review';
  const wa = (message) => 'https://wa.me/919749305947?text=' + encodeURIComponent(message);
  const ext = 'target="_blank" rel="noopener noreferrer"';
  const arrow = '<span class="rightArr" aria-hidden="true">↗</span>';
  const money = (value) =>
    '₹' +
    Number(value).toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  function today() {
    const parts = Object.fromEntries(
      dateParts.formatToParts(new Date()).map((v) => [v.type, v.value]),
    );
    return `${parts.year}-${parts.month}-${parts.day}`;
  }
  function datePlus(date, n) {
    const d = new Date(date + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function dayName(d) {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'UTC',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(new Date(d + 'T12:00:00Z'));
  }
  function firstDate() {
    const now = today(),
      day = new Date(now + 'T12:00:00Z').getUTCDay();
    return datePlus(now, (6 - day + 7) % 7 || 7);
  }
  function time(v) {
    const h = Math.floor(v / 60);
    return `${h % 12 || 12}:${String(v % 60).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }
  function rateLine(g) {
    const d = g.prices[30] ? 30 : 60;
    return `${money(g.prices[d])}${g.per ? ' per person' : ''} / ${d === 30 ? '30 min' : 'hour'}`;
  }

  function crumb(title) {
    return `<nav class="crumb" aria-label="Breadcrumb"><a href="${path()}">MAXPLAY</a> <span aria-hidden="true">/</span> ${title}</nav>`;
  }
  function page(content) {
    return `<section class="page"><div class="bound">${content}</div></section>`;
  }
  function offerTiming() {
    return 'Monday to Friday · Until 5 PM';
  }
  function locationStrip() {
    return `<section class="locationStrip"><div class="bound"><div><p class="kicker">LOCATE US</p><h2>SEE YOU IN GOPEGARH.</h2><p>Near Meetup Cafe, Midnapore.</p></div><a class="pill outline" href="${path('visit')}">Open the map ${arrow}</a></div></section>`;
  }
  function home() {
    return (
      cinematicHero() +
      gamePicker('lineup') +
      `<section class="afterPlay"><div class="bound">
      <a class="featureTile" href="${path('offers')}"><img src="${asset('media/rally.webp')}" alt="" loading="lazy"><div><p class="kicker">WEEKDAYS · UNTIL 5 PM</p><h2>30% OFF.</h2><p>See Happy Hours &amp; prices ${arrow}</p></div></a>
      <a class="featureTile" ${ext} href="${wa('Hi MAXPLAY! I’d like to ask about a group session or birthday booking.')}"><img src="${asset('media/social.webp')}" alt="" loading="lazy"><div><p class="kicker">BIRTHDAYS &amp; GROUPS</p><h2>BRING YOUR CREW.</h2><p>Ask on WhatsApp ${arrow}</p></div></a>
      </div></section>` +
      locationStrip()
    );
  }
  function catalog() {
    return (
      `<div class="bound gameCrumb">${crumb('All games')}</div>` +
      gamePicker('lineup', true) +
      locationStrip()
    );
  }
  function offers() {
    return (
      page(
        `${crumb('Happy Hours')}<h1 class="pageTitle">Happy Hours.</h1><section class="posterOffer"><div class="micro">${offerTiming()}</div><h2 class="sectionTitle">30% off all games.</h2><p>Monday to Friday up to 5 PM. Walk in for the offer. Check with MAXPLAY for advance reservations that fall during Happy Hours.</p><a class="pill" href="/ventures/maxplay/games/">Explore games ${arrow}</a></section><h2 class="subHead">Standard leaflet prices</h2><table class="priceTable"><thead><tr><th>Experience</th><th>30 minutes</th><th>1 hour</th></tr></thead><tbody>${games.map((g) => `<tr><td><a href="${path('book/' + g.id)}">${g.name}</a></td><td>${g.prices[30] ? money(g.prices[30]) + (g.per ? ' / person' : '') : 'Unlisted'}</td><td>${money(g.prices[60])}${g.per ? ' / person' : ''}</td></tr>`).join('')}</tbody></table><p class="help">The printed offer lists a minimum 50% advance for pre-booking.</p>`,
      ) + locationStrip()
    );
  }
  function visit() {
    return page(
      `${crumb('Locate us')}<h1 class="pageTitle">Locate us.</h1><div class="visitgrid"><div class="address"><h2 class="subHead">MAXPLAY Gaming Zone</h2><p>Gopegarh, near Meetup Cafe<br>Midnapore, West Bengal 721102</p><a class="pillDark" ${ext} href="${directions}">Get directions ${arrow}</a><p><a ${ext} href="${pin}">Open the venue’s Google Maps link ↗</a></p><p><a href="tel:+919749305947">+91 97493 05947</a> &nbsp;·&nbsp; <a ${ext} href="${instagram}">Instagram ↗</a></p></div><figure class="mapBox"><iframe src="${embed}" title="MAX PLAY Gaming Zone on Google Maps in Gopegarh, Midnapore" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><figcaption>MAX PLAY (Gaming Zone) · Gopgarh, Midnapore</figcaption></figure></div>`,
    );
  }
  function links() {
    const links = [
      ['book', 'All games & booking', '/ventures/maxplay/games/'],
      ['offers', 'Happy Hours & prices', '/ventures/maxplay/offers/'],
      ['map', 'Locate us on the map', '/ventures/maxplay/visit/'],
      ['chat', 'WhatsApp MAXPLAY', wa('Hi MAXPLAY! I’d like to ask about a gaming session.')],
      [
        'party',
        'Birthday & group enquiries',
        wa(
          'Hi MAXPLAY! I’d like to ask about a group booking. My preferred date, time and group size are: ',
        ),
      ],
      ['camera', 'Instagram', instagram],
      ['review', 'Leave a Google review', review],
      ['phone', 'Call the venue', 'tel:+919749305947'],
    ];
    return page(
      `${crumb('All links')}<h1 class="pageTitle">All MAXPLAY links.</h1><div class="linkTiles">${links.map(([image, label, href], index) => `<a class="linkTile linkTile-${image}" href="${href}" ${href.startsWith('https') ? ext : ''}><img src="${asset('links/')}${image}.webp" width="780" height="480" loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async" alt="">${image === 'map' ? '<small class="mapCredit" aria-hidden="true">© OpenStreetMap contributors · © CARTO</small>' : ''}<span class="linkTileLabel">${label}${arrow}</span></a>`).join('')}</div>`,
    );
  }
  const storeKey = 'maxplay.studio.reservations.v1';
  let memory = [],
    useMemory = false;
  const starts = [840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110],
    close = 1140;
  function getBookings() {
    try {
      const arr = useMemory ? memory : JSON.parse(localStorage.getItem(storeKey) || '[]');
      return Array.isArray(arr)
        ? arr.filter(
            (b) =>
              b &&
              byId(b.game) &&
              /^\d{4}-\d{2}-\d{2}$/.test(b.date) &&
              starts.includes(b.start) &&
              [30, 60].includes(b.duration) &&
              Number.isFinite(b.total) &&
              Number.isFinite(b.paid) &&
              typeof b.id === 'string' &&
              /^[a-zA-Z0-9-]+$/.test(b.id),
          )
        : [];
    } catch {
      return memory;
    }
  }
  function save(arr) {
    memory = arr;
    try {
      localStorage.setItem(storeKey, JSON.stringify(arr));
    } catch {
      useMemory = true;
    }
  }
  function free(g, date, s, d, arr = getBookings()) {
    return (
      starts.includes(s) &&
      s + d <= close &&
      !arr.some(
        (b) =>
          b.date === date &&
          s < b.start + b.duration &&
          b.start < s + d &&
          byId(b.game).resources.some((r) => g.resources.includes(r)),
      )
    );
  }
  async function exclusive(fn) {
    return navigator.locks?.request ? navigator.locks.request(storeKey, fn) : fn();
  }
  let booking = null,
    done = null,
    deskDate = firstDate(),
    deskNotice = '';
  function choose(g) {
    booking = {
      game: g.id,
      date: firstDate(),
      duration: 60,
      count: g.per ? 2 : 1,
      start: 900,
    };
    done = null;
  }
  function ensureStart(g) {
    if (!free(g, booking.date, booking.start, booking.duration)) {
      booking.start = starts.find((s) => free(g, booking.date, s, booking.duration)) ?? null;
    }
  }
  function bookingPanel(g) {
    const sample = matchTitle(g.id, new URLSearchParams(location.search).get('title'));
    if (done) {
      return `<div class="note good" role="status"><strong>Demo booking confirmed</strong></div><h2>${g.name}</h2><p>${dayName(done.date)} · ${time(done.start)}–${time(done.start + done.duration)}</p><div class="summary"><div class="pair"><span>Simulated advance</span><b>${money(done.paid)}</b></div><div class="pair"><span>Balance at the counter</span><b>${money(done.total - done.paid)}</b></div></div><p class="help">Saved to this browser’s demo schedule. For a real reservation, contact MAXPLAY.</p><div class="ctaStack"><a href="/ventures/maxplay/desk/?date=${done.date}" class="pillDark">View front desk ↗</a><button class="outline" data-again>Try another time</button></div>`;
    }
    ensureStart(g);
    const b = booking,
      total = g.prices[b.duration] * b.count,
      advance = total / 2,
      weekday = ![0, 6].includes(new Date(b.date + 'T12:00:00Z').getUTCDay());
    const ask = `Hi MAXPLAY! Is ${g.name}${sample ? ' (' + sample.title + ')' : ''} available on ${dayName(b.date)} ${b.date.slice(0, 4)}${b.start !== null ? ' at ' + time(b.start) : ''} for ${b.duration} minutes${g.per ? ' for ' + b.count + ' players' : ''}? Please confirm the price and advance.`;
    return `<h2>Choose a slot</h2>${sample ? '<p class="bookingGame">Sample title · ' + sample.title + '</p>' : ''}<p class="help">Sample availability in Midnapore time (IST).</p><div class="fieldrow"><label><span class="label">Date</span><input class="control" type="date" id="bookingDate" min="${today()}" max="${datePlus(today(), 90)}" value="${b.date}"></label>${g.per ? `<label><span class="label">Players</span><select class="control" id="players">${[1, 2, 3, 4].map((n) => `<option value="${n}" ${n === b.count ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}</div>
 <fieldset><legend>Session length</legend><div class="options">${Object.keys(g.prices)
   .map(
     (d) =>
       `<button class="chip" data-duration="${d}" aria-pressed="${+d === b.duration}">${+d === 60 ? '1 hour' : '30 minutes'}</button>`,
   )
   .join('')}</div></fieldset>
 <fieldset><legend>Start time</legend><div class="slots">${starts.map((s) => `<button class="timeButton" data-time="${s}" aria-pressed="${s === b.start}" ${free(g, b.date, s, b.duration) ? '' : 'disabled'}>${time(s)}</button>`).join('')}</div></fieldset>
 ${b.start === null ? '<p class="note">No sample slot fits this session. Try a different date or length.</p>' : ''}
 <div class="summary"><div class="pair"><span>Standard session total${g.per ? ' · ' + b.count + ' player' + (b.count === 1 ? '' : 's') : ''}</span><b>${money(total)}</b></div><div class="pair"><span>Minimum advance · 50%</span><b>${money(advance)}</b></div><div class="pair"><span>Balance</span><b>${money(total - advance)}</b></div></div>
 ${weekday && b.start !== null && b.start < 1020 ? '<p class="note">Happy Hours applies to walk-ins. Ask MAXPLAY whether your pre-booking qualifies for the discount.</p>' : ''}
 <div class="ctaStack"><button class="pillDark" data-reserve ${b.start === null ? 'disabled' : ''}>Try demo booking</button><a class="outline" ${ext} href="${wa(ask)}">Ask on WhatsApp ↗</a></div><p class="help">The demo simulates the advance. WhatsApp opens a request for the venue to confirm.</p>`;
  }
  function book(g) {
    return page(
      `${crumb(`<a href="/ventures/maxplay/games/">All games</a> &nbsp;/&nbsp; Booking`)}<h1 class="pageTitle">${g.name}</h1><div class="bookinggrid"><div><div class="bookingArt"><img src="${asset(stationArt[g.id])}" alt="" fetchpriority="high"></div><div class="bookingInfo"><h2>${rateLine(g)}</h2><p>${g.copy}</p><p><a class="uLink" href="/ventures/maxplay/offers/">All prices & Happy Hours ↗</a></p></div></div><section id="bookingPanel" class="panel">${bookingPanel(g)}</section></div>`,
    );
  }
  function updatePanel(focus = '') {
    const panel = document.querySelector('#bookingPanel');
    if (!panel) return;
    panel.innerHTML = bookingPanel(byId(booking.game));
    if (focus) panel.querySelector(focus)?.focus({ preventScroll: true });
  }
  function desk() {
    const arr = getBookings()
      .filter((b) => b.date === deskDate)
      .sort((a, b) => a.start - b.start);
    return page(`${crumb('Front-desk demo')}<h1 class="pageTitle">Front desk.</h1><p class="lead">A local sample schedule. The console, racing wheel and PSVR2 share equipment in this example.</p>
 <div class="deskgrid"><section class="panel"><h2>Station schedule</h2><label class="label space" for="deskDate">Schedule date</label><input id="deskDate" class="control" type="date" value="${deskDate}" min="${today()}" max="${datePlus(today(), 90)}"><ul class="sheetList">${arr.length ? arr.map((b) => `<li><div><b>${time(b.start)}–${time(b.start + b.duration)}</b><small>${byId(b.game).name} · ${b.source === 'walk' ? 'Walk-in' : 'Demo reservation'}</small><small>${money(b.paid)} paid · ${money(b.total - b.paid)} due</small></div><button class="smallButton" data-release="${b.id}">Release</button></li>`).join('') : '<li>No sessions recorded for this day.</li>'}</ul></section>
 <section class="panel"><h2>Add a sample walk-in</h2><form id="walk" class="space"><label class="label" for="walkGame">Experience</label><select class="control" id="walkGame">${games.map((g) => `<option value="${g.id}">${g.name}</option>`).join('')}</select><label class="label" for="walkLength">Duration</label><select id="walkLength" class="control"><option value="60">1 hour</option><option value="30">30 minutes</option></select><div id="walkPlayersBox" hidden><label class="label" for="walkPlayers">Players</label><select id="walkPlayers" class="control">${[1, 2, 3, 4].map((n) => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></div><label class="label" for="walkTime">Requested start</label><select id="walkTime" class="control">${starts.map((s) => `<option value="${s}" ${s === 900 ? 'selected' : ''}>${time(s)}</option>`).join('')}</select><button class="pillDark" type="submit">Record walk-in</button></form><p id="deskMessage" class="note" role="status">${deskNotice}</p></section></div>`);
  }
  function addBooking(arr, g, date, start, duration, count, source) {
    const total = g.prices[duration] * count;
    const b = {
      id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      game: g.id,
      date,
      start,
      duration,
      count,
      total,
      paid: source === 'walk' ? 0 : total / 2,
      source,
    };
    save([...arr, b]);
    return b;
  }
  main.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const ds = btn.dataset;
    if (ds.duration) {
      booking.duration = +ds.duration;
      updatePanel(`[data-duration="${booking.duration}"]`);
      return;
    }
    if (ds.time) {
      booking.start = +ds.time;
      updatePanel(`[data-time="${booking.start}"]`);
      return;
    }
    if ('again' in ds) {
      done = null;
      updatePanel('#bookingDate');
      return;
    }
    if ('reserve' in ds) {
      const field = document.querySelector('#bookingDate');
      if (!field.value || !field.reportValidity()) return;
      const b = { ...booking },
        g = byId(b.game);
      btn.disabled = true;
      await exclusive(() => {
        if (done || booking.game !== b.game) return;
        const arr = getBookings();
        if (free(g, b.date, b.start, b.duration, arr)) {
          done = addBooking(arr, g, b.date, b.start, b.duration, b.count, 'web');
          deskDate = b.date;
        }
      });
      updatePanel();
      if (!done) {
        const n = document.createElement('p');
        n.className = 'note';
        n.textContent = 'That time was just taken. Choose another slot.';
        document.querySelector('#bookingPanel')?.prepend(n);
      }
      return;
    }
    if (ds.release) {
      await exclusive(() => save(getBookings().filter((b) => b.id !== ds.release)));
      deskNotice = 'Sample session released.';
      main.innerHTML = desk();
    }
  });
  main.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'bookingDate') {
      if (el.validity.valid && el.value) {
        booking.date = el.value;
        updatePanel('#bookingDate');
      } else el.reportValidity();
    }
    if (el.id === 'players') {
      booking.count = +el.value;
      updatePanel('#players');
    }
    if (el.id === 'deskDate') {
      if (el.validity.valid && el.value) {
        deskDate = el.value;
        deskNotice = '';
        main.innerHTML = desk();
      } else el.reportValidity();
    }
    if (el.id === 'walkGame') {
      const g = byId(el.value);
      document.querySelector('#walkPlayersBox').hidden = !g.per;
      const half = document.querySelector('#walkLength option[value="30"]');
      half.disabled = !g.prices[30];
      if (half.disabled) document.querySelector('#walkLength').value = '60';
    }
  });
  main.addEventListener('submit', async (e) => {
    if (e.target.id !== 'walk') return;
    e.preventDefault();
    const g = byId(document.querySelector('#walkGame').value),
      s = +document.querySelector('#walkTime').value,
      d = +document.querySelector('#walkLength').value,
      n = g.per ? +document.querySelector('#walkPlayers').value : 1;
    let saved = false;
    await exclusive(() => {
      const arr = getBookings();
      if (g.prices[d] && free(g, deskDate, s, d, arr)) {
        addBooking(arr, g, deskDate, s, d, n, 'walk');
        saved = true;
      }
    });
    if (saved) {
      deskNotice = 'Walk-in added. The customer slot list is updated.';
      main.innerHTML = desk();
    } else
      document.querySelector('#deskMessage').textContent =
        'That session overlaps another booking or runs beyond the sample hours. Choose another start time.';
  });

  function route() {
    const [view, id] = location.pathname.slice(path().length).split('/');
    const pages = {
      games: [catalog, 'All games'],
      offers: [offers, 'Happy Hours'],
      visit: [visit, 'Locate us'],
      links: [links, 'All links'],
      desk: [desk, 'Front desk'],
    };
    if (view === 'book' && byId(id)) {
      const game = byId(id);
      choose(game);
      main.innerHTML = book(game);
      document.title = game.name + ' · MAXPLAY';
    } else if (Object.hasOwn(pages, view)) {
      const [content, title] = pages[view];
      if (view === 'desk') {
        const date = new URLSearchParams(location.search).get('date');
        if (
          date &&
          /^\d{4}-\d{2}-\d{2}$/.test(date) &&
          date >= today() &&
          date <= datePlus(today(), 90)
        ) {
          const value = new Date(date + 'T12:00:00Z');
          if (!Number.isNaN(value.getTime()) && value.toISOString().slice(0, 10) === date)
            deskDate = date;
        }
      }
      main.innerHTML = content();
      document.title = title + ' · MAXPLAY';
      document
        .querySelector('.nav a[href="' + path(view) + '"]')
        ?.setAttribute('aria-current', 'page');
    } else {
      main.innerHTML = home();
    }
    mountHero();
    mountPicker(games, money);
  }
  window.addEventListener('storage', (event) => {
    if (event.key !== storeKey) return;
    if (document.querySelector('#bookingPanel') && !done) updatePanel();
    if (location.pathname === path('desk')) main.innerHTML = desk();
  });
  route();
})();
