(() => {
  'use strict';

  const platforms = [
    {
      name: 'PlayStation 5',
      station: 'ps5',
      titles: [
        [
          'tekken',
          'Tekken 8',
          'Fighting',
          '#de586b',
          'Settle it in a best-of-three. Pick your fighter and trade rounds on PS5.',
        ],
        [
          'gta',
          'Grand Theft Auto VI',
          'Open world',
          '#f187b9',
          'A preview of the kind of open-world game you could request for a console session.',
        ],
        [
          'cod',
          'Call of Duty: Black Ops 6',
          'Shooter',
          '#ea8c3b',
          'Request a fast round of multiplayer or ask the venue which modes are set up.',
        ],
        [
          'fc',
          'EA Sports FC 25',
          'Football',
          '#aede82',
          'Choose your club and bring a friend for a head-to-head match.',
        ],
        [
          'wwe',
          'WWE 2K24',
          'Wrestling',
          '#e28c70',
          'Pick a wrestler and take the rivalry into the ring.',
        ],
      ],
    },
    {
      name: 'PS VR2',
      station: 'psvr',
      titles: [
        [
          'village',
          'Resident Evil Village',
          'Survival horror',
          '#a7b6bd',
          'Step into the village in VR and explore it from Ethan’s point of view.',
        ],
        [
          'nms',
          'No Man’s Sky',
          'Space exploration',
          '#78c9d6',
          'Lift off in VR and look around the cockpit before you find your next planet.',
        ],
      ],
    },
    {
      name: 'Meta Quest',
      station: 'quest',
      titles: [
        [
          'beat',
          'Beat Saber',
          'Rhythm',
          '#dc71cd',
          'Find the beat and cut through the blocks with your controllers.',
        ],
        [
          'mini',
          'Walkabout Mini Golf',
          'Mini golf',
          '#b7d284',
          'Play through themed courses at your own pace.',
        ],
        [
          'pistol',
          'Pistol Whip',
          'Action rhythm',
          '#f475a4',
          'Dodge obstacles and time each move to the soundtrack.',
        ],
      ],
    },
    {
      name: 'Racing wheel',
      station: 'racing',
      titles: [
        [
          'gt7',
          'Gran Turismo 7',
          'Sim racing',
          '#829afa',
          'Take the wheel, learn the racing line and see what you can shave off your lap.',
        ],
        [
          'f1',
          'F1 25',
          'Formula 1',
          '#ff7c8c',
          'Choose a circuit and work on your braking points from the driver’s seat.',
        ],
        [
          'acc',
          'Assetto Corsa Competizione',
          'GT racing',
          '#a4bcf0',
          'Get the feel of the wheel before trying a clean lap in a GT car.',
        ],
      ],
    },
    {
      name: 'VR racing',
      station: 'ultimate',
      titles: [
        [
          'gt7',
          'Gran Turismo 7',
          'VR sim racing',
          '#ada3ff',
          'Pair the wheel with PS VR2 so you can look through the apex as you turn.',
        ],
      ],
    },
    {
      name: 'Table games',
      station: null,
      titles: [
        [
          'pool',
          '8-Ball Pool',
          'Pool table',
          '#76d3b1',
          'Rack the balls and play a match with a friend.',
          'pool',
        ],
        [
          'tennis',
          'Table Tennis',
          'Table tennis',
          '#f3a988',
          'Grab a paddle and play a first-to-eleven set.',
          'tennis',
        ],
      ],
    },
  ];

  const lineup = platforms.flatMap((platform) =>
    platform.titles.map(([id, title, genre, tint, description, table]) => ({
      id,
      title,
      genre,
      tint,
      description,
      station: table || platform.station,
      sample: !table,
      image: table ? 'media/' + table + '.webp' : 'covers/' + id + '.webp',
    })),
  );

  const asset = (file) => '/ventures/maxplay/assets/' + file;
  const path = (suffix = '') => '/ventures/maxplay/' + (suffix ? suffix + '/' : '');
  const matchTitle = (station, key) =>
    lineup.find((item) => item.station === station && item.id === key && item.sample);
  const stationArt = {
    ps5: 'media/console.webp',
    psvr: 'media/vr.webp',
    racing: 'covers/gt7.webp',
    ultimate: 'media/rally.webp',
    quest: 'media/quest.webp',
    pool: 'media/pool.webp',
    tennis: 'media/tennis.webp',
  };

  const films = [
    { id: 'console', name: 'Game night' },
    { id: 'vr', name: 'Virtual reality' },
    { id: 'rally', name: 'Sim racing' },
  ];

  function cinematicHero() {
    return (
      '<section class="filmHero" aria-labelledby="hero-title">' +
      '<div class="filmFrame"><div class="filmMedia" aria-hidden="true"><div class="filmLayer current"><img src="' +
      asset('media/console.webp') +
      '" alt="" fetchpriority="high"><video muted playsinline loop preload="none"></video></div><div class="filmLayer"><img alt=""><video muted playsinline loop preload="none"></video></div></div>' +
      '<div class="filmShade" aria-hidden="true"></div><div class="filmContent bound">' +
      '<div class="filmCopy"><p class="kicker"><i></i> GOPEGARH, MIDNAPORE</p><h1 id="hero-title">PRESS<br><em>START.</em></h1><p class="tagline">PS5, VR, sim racing and table games.</p>' +
      '<a class="pill primary" href="#lineup"><span>Find your game</span><span aria-hidden="true">↘</span></a></div>' +
      '<div class="filmNav"><button class="filmPreview" type="button" data-next-film aria-label="Play the virtual reality scene"><img src="' +
      asset('media/vr.webp') +
      '" alt=""><span class="filmPlay" aria-hidden="true">▶</span></button>' +
      '<div class="filmLabels"><span class="mono filmNextName">Virtual reality</span><span class="mono filmCount" aria-live="polite">01 / 03</span></div><button type="button" class="filmMotion" data-film-motion aria-label="Pause background video">Ⅱ</button></div></div></div>' +
      '</section>'
    );
  }

  function gamePicker(id, pageHeading = false) {
    const h = pageHeading ? 'h1' : 'h2';
    return (
      '<section class="lineup" id="' +
      id +
      '" aria-labelledby="' +
      id +
      '-title"><div class="bound">' +
      '<div class="lineupHead"><div><p class="kicker">THE LINEUP</p><' +
      h +
      ' id="' +
      id +
      '-title">CHOOSE YOUR GAME.</' +
      h +
      '></div>' +
      '<button type="button" class="shuffle" data-shuffle><span aria-hidden="true">⤨</span> Surprise me</button></div>' +
      '<div class="platforms" role="group" aria-label="Gaming platforms">' +
      platforms
        .map(
          (platform, index) =>
            '<button type="button" data-platform="' +
            index +
            '" aria-pressed="' +
            (index === 0) +
            '">' +
            platform.name +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<div class="gameDeck"><div class="deckMedia"><div class="coverWheel" role="group" aria-label="Rotate game covers" tabindex="0"></div>' +
      '<div class="deckControls"><button type="button" data-deck-step="-1" aria-label="Previous game">←</button><span class="mono deckCount"></span><button type="button" data-deck-step="1" aria-label="Next game">→</button></div></div>' +
      '<div class="selectedInfo"></div></div></div></section>'
    );
  }

  function mountHero() {
    const hero = document.querySelector('.filmHero');
    if (!hero) return;
    const frame = hero.querySelector('.filmFrame');
    const layers = [...hero.querySelectorAll('.filmLayer')];
    const next = hero.querySelector('[data-next-film]');
    const toggle = hero.querySelector('[data-film-motion]');
    const name = hero.querySelector('.filmNextName');
    const count = hero.querySelector('.filmCount');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = navigator.connection?.saveData;
    let index = 0;
    let current = 0;
    let busy = false;
    let isVisible = true;
    let paused = motion.matches || Boolean(saveData);

    for (const layer of layers) {
      const video = layer.querySelector('video');
      video.addEventListener('playing', () => {
        video.classList.add('hasFrame');
      });
      video.addEventListener('emptied', () => {
        video.classList.remove('hasFrame');
      });
    }

    function playback() {
      const video = layers[current].querySelector('video');
      toggle.textContent = paused ? '▶' : 'Ⅱ';
      toggle.setAttribute(
        'aria-label',
        paused ? 'Play background video' : 'Pause background video',
      );
      if (paused || !isVisible || document.hidden) {
        video.pause();
        return;
      }
      if (!video.getAttribute('src')) video.src = asset('media/' + films[index].id + '.mp4');
      video.play().catch(() => {});
    }

    function updateNav() {
      const incoming = films[(index + 1) % films.length];
      name.textContent = incoming.name;
      next.querySelector('img').src = asset('media/' + incoming.id + '.webp');
      next.setAttribute('aria-label', 'Play the ' + incoming.name + ' scene');
      count.textContent = String(index + 1).padStart(2, '0') + ' / 03';
    }

    next.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      index = (index + 1) % films.length;
      const adjacent = 1 - current;
      const incoming = layers[adjacent];
      const outgoing = layers[current];
      const film = films[index];
      const video = incoming.querySelector('video');
      video.pause();
      video.classList.remove('hasFrame');
      video.removeAttribute('src');
      video.load();
      incoming.querySelector('img').src = asset('media/' + film.id + '.webp');
      incoming.classList.add('incoming');
      outgoing.querySelector('video').pause();
      if (!paused && isVisible && !document.hidden) {
        video.src = asset('media/' + film.id + '.mp4');
        video.play().catch(() => {});
      }
      const finish = () => {
        outgoing.classList.remove('current');
        incoming.classList.remove('incoming');
        incoming.classList.add('current');
        incoming.style.clipPath = '';
        current = adjacent;
        busy = false;
        updateNav();
        playback();
      };
      if (motion.matches || !window.gsap) {
        finish();
        return;
      }
      const origin = next.getBoundingClientRect();
      const bounds = frame.getBoundingClientRect();
      const left = ((origin.left - bounds.left) / bounds.width) * 100;
      const top = ((origin.top - bounds.top) / bounds.height) * 100;
      const right = left + (origin.width / bounds.width) * 100;
      const bottom = top + (origin.height / bounds.height) * 100;
      gsap.fromTo(
        incoming,
        {
          clipPath:
            'polygon(' +
            left +
            '% ' +
            top +
            '%, ' +
            right +
            '% ' +
            top +
            '%, ' +
            right +
            '% ' +
            bottom +
            '%, ' +
            left +
            '% ' +
            bottom +
            '%)',
        },
        {
          clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',
          duration: 0.88,
          ease: 'power3.inOut',
          onComplete: finish,
        },
      );
    });
    toggle.addEventListener('click', () => {
      paused = !paused;
      playback();
    });
    document.addEventListener('visibilitychange', playback);
    motion.addEventListener('change', () => {
      paused = motion.matches;
      playback();
    });
    if ('IntersectionObserver' in window)
      new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        playback();
      }).observe(hero);
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          hero.querySelector('.filmCopy'),
          { y: 24 },
          { y: 0, duration: 0.9, ease: 'power3.out' },
        );
        gsap.to(frame, {
          clipPath: 'polygon(3% 1%,97% 3%,94% 93%,7% 100%)',
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'center center', end: 'bottom 14%', scrub: 0.56 },
        });
      });
    }
    updateNav();
    playback();
  }

  function mountPicker(games, money) {
    const picker = document.querySelector('.lineup');
    if (!picker) return;
    const tabs = [...picker.querySelectorAll('[data-platform]')];
    const wheel = picker.querySelector('.coverWheel');
    const info = picker.querySelector('.selectedInfo');
    const counter = picker.querySelector('.deckCount');
    const deck = picker.querySelector('.gameDeck');
    const arrows = [...picker.querySelectorAll('[data-deck-step]')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let platformIndex = 0;
    let items = [];
    let covers = [];
    let target = 0;
    let touch;
    let suppressClick = false;
    const pose = { position: 0 };
    const wrap = (i) => ((i % items.length) + items.length) % items.length;

    function renderOrbit() {
      covers.forEach((card, i) => {
        const raw = wrap(i - pose.position + items.length / 2) - items.length / 2;
        const offset = items.length === 2 && raw === -1 ? 1 : raw;
        const distance = Math.abs(offset);
        const lean = Math.sin(Math.max(-1.5, Math.min(1.5, offset)) * 0.86);
        card.style.setProperty('--x', lean * 77 + '%');
        card.style.setProperty('--y', distance * 13 + '%');
        card.style.setProperty('--tilt', lean * -44 + 'deg');
        card.style.setProperty('--turn', lean * 12 + 'deg');
        card.style.setProperty('--size', Math.max(0.5, 1 - distance * 0.23));
        card.style.setProperty('--dim', Math.max(0, 1 - distance * 0.49));
        card.style.zIndex = Math.round(80 - distance * 20);
        card.classList.toggle('offStage', distance > 1.3);
      });
    }

    function showSelection() {
      const index = wrap(target);
      const item = items[index];
      const game = games.find((entry) => entry.id === item.station);
      const rate = Object.entries(game.prices)
        .map(
          ([mins, price]) =>
            '<div><span>' + mins + ' MIN</span><strong>' + money(price) + '</strong></div>',
        )
        .join('');
      const book = path('book/' + item.station) + (item.sample ? '?title=' + item.id : '');
      deck.style.setProperty('--game-tint', item.tint);
      covers.forEach((card, i) => {
        card.setAttribute('aria-pressed', String(i === index));
        card.tabIndex = -1;
      });
      counter.textContent =
        String(index + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
      info.innerHTML =
        '<p class="kicker selectionTag">' +
        (item.sample ? 'SAMPLE TITLE' : item.genre) +
        ' <span> / </span> ' +
        game.name +
        '</p>' +
        '<h3>' +
        item.title +
        '</h3><p class="selectionDesc">' +
        item.description +
        '</p>' +
        '<div class="deckRates" aria-label="Standard session prices">' +
        rate +
        '</div>' +
        '<div class="selectionActions"><a href="' +
        book +
        '" class="pill primary">See booking times <span aria-hidden="true">↗</span></a>' +
        '<small>' +
        (game.per ? 'Per player · ' : '') +
        '50% minimum advance</small></div>' +
        (item.sample
          ? '<p class="gameNote">Ask MAXPLAY to confirm this title before booking.</p>'
          : '');
    }

    function go(step) {
      if (!step || items.length < 2) return;
      target += step;
      showSelection();
      if (motion.matches || !window.gsap) {
        pose.position = target;
        renderOrbit();
      } else {
        gsap.to(pose, {
          position: target,
          duration: 0.68,
          ease: 'power3.out',
          overwrite: true,
          onUpdate: renderOrbit,
        });
      }
    }

    function select(index) {
      platformIndex = index;
      const station = platforms[index].station;
      items = lineup.filter((item) => (station ? item.station === station : !item.sample));
      window.gsap?.killTweensOf(pose);
      target = 0;
      pose.position = 0;
      wheel.innerHTML = items
        .map(
          (item, i) =>
            '<button type="button" class="wheelCard" data-cover="' +
            i +
            '" aria-label="Show ' +
            item.title.replace(/"/g, '&quot;') +
            '" tabindex="-1"><img src="' +
            asset(item.image) +
            '" alt="" decoding="async" draggable="false"></button>',
        )
        .join('');
      covers = [...wheel.children];
      tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(index === i)));
      arrows.forEach((button) => {
        button.disabled = items.length < 2;
      });
      showSelection();
      renderOrbit();
    }

    picker.addEventListener('click', (event) => {
      const tab = event.target.closest('[data-platform]');
      const arrow = event.target.closest('[data-deck-step]');
      const card = event.target.closest('[data-cover]');
      if (tab && Number(tab.dataset.platform) !== platformIndex)
        select(Number(tab.dataset.platform));
      if (arrow) go(Number(arrow.dataset.deckStep));
      if (card && !suppressClick) {
        const distance = wrap(Number(card.dataset.cover) - target);
        go(distance > items.length / 2 ? distance - items.length : distance);
      }
      if (event.target.closest('[data-shuffle]')) {
        const random = Math.floor(Math.random() * (platforms.length - 1));
        select(random >= platformIndex ? random + 1 : random);
        go(Math.floor(Math.random() * items.length));
      }
    });
    wheel.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      go(event.key === 'ArrowLeft' ? -1 : 1);
    });
    wheel.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary) return;
      suppressClick = false;
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    wheel.addEventListener('pointercancel', () => {
      touch = undefined;
    });
    wheel.addEventListener('pointerup', (event) => {
      if (touch?.id !== event.pointerId) return;
      const dx = event.clientX - touch.x;
      const dy = event.clientY - touch.y;
      touch = undefined;
      if (Math.abs(dx) > 36 && Math.abs(dx) > 1.3 * Math.abs(dy)) {
        suppressClick = true;
        go(-Math.sign(dx));
        setTimeout(() => {
          suppressClick = false;
        }, 300);
      }
    });
    select(0);
  }

  window.Maxplay = {
    asset,
    path,
    matchTitle,
    stationArt,
    cinematicHero,
    gamePicker,
    mountHero,
    mountPicker,
  };
})();
