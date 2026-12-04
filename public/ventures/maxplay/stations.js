(() => {
  'use strict';

  const path = (suffix = '') => '/ventures/maxplay/' + (suffix ? suffix + '/' : '');
  const asset = (file) => path() + 'assets/' + file;
  const stationArt = {
    ps5: 'media/station-ps5.webp',
    psvr: 'media/station-psvr.webp',
    racing: 'media/station-racing.webp',
    ultimate: 'media/station-ultimate.webp',
    quest: 'media/station-quest.webp',
    pool: 'media/station-pool.webp',
    tennis: 'media/station-tennis.webp',
  };
  const displays = {
    ps5: { label: 'PlayStation 5', tint: '#bd9dff', examples: 'EA Sports FC, Tekken 8, WWE 2K' },
    psvr: { label: 'PS VR2', tint: '#90bafa', examples: 'Resident Evil Village, No Man’s Sky' },
    racing: { label: 'Racing wheel', tint: '#ff9eab', examples: 'Gran Turismo 7, F1 25' },
    ultimate: { label: 'VR racing', tint: '#c7a1ff', examples: 'Gran Turismo 7' },
    quest: { label: 'Meta Quest', tint: '#a0d7fa', examples: 'Beat Saber, Walkabout Mini Golf' },
    pool: { label: '8-Ball Pool', tint: '#9de2c9' },
    tennis: { label: 'Table Tennis', tint: '#f7b0a1' },
  };

  function sessionDetails(station, duration, money) {
    const { examples } = displays[station.id];
    const rates = Object.entries(station.prices).map(([minutes, price]) =>
      `<button type="button" data-session-length="${minutes}" aria-pressed="${Number(minutes) === duration}">
        <span>${minutes === '60' ? '1 hour' : '30 min'}</span><strong>${money(price)}</strong>
      </button>`,
    ).join('');
    return `<div class="stationHeading"><p class="stationCategory">${station.category}</p><h2 id="current-station">${station.name}</h2></div>
      <div class="sessionRates" role="group" aria-label="Session length and price${station.per ? ' per person' : ''}">${rates}</div>
      <div class="sessionBook">
        <a class="pill primary sessionCTA" href="${path('book/' + station.id)}?duration=${duration}">See booking times <span aria-hidden="true">↗</span></a>
        <span class="perPerson">${station.per ? 'Rates per person · ' : ''}50% minimum advance</span>
      </div>
      ${examples ? `<details class="stationExamples"><summary>Example games</summary><p>${examples}. Ask MAXPLAY for the current lineup.</p></details>` : ''}`;
  }

  function stationExperience(stations, money) {
    const selected = stations[0];
    return `<section class="stationExperience" aria-labelledby="station-title">
      <div class="bound stationLayout">
        <div class="stationIntro">
          <p class="stationLocation">Gopegarh, Midnapore</p>
          <h1 id="station-title">Book a<br>play session<span>.</span></h1>
        </div>
        <figure class="stationStage" aria-label="Interactive equipment preview">
          <div class="stationView">
            <img class="stationPoster" src="${asset(stationArt[selected.id])}" alt="" fetchpriority="high" decoding="async" draggable="false">
            <div class="stationCanvas" aria-hidden="true"></div>
          </div>
          <div class="stageNavigation" role="group" aria-label="Browse stations">
            <button type="button" data-station-step="-1" aria-label="Previous station">←</button>
            <button type="button" data-station-step="1" aria-label="Next station">→</button>
          </div>
        </figure>
        <div class="stationDetails" aria-labelledby="current-station">${sessionDetails(selected, 30, money)}</div>
        <div class="stationRail">
          <div class="stationTabs" role="group" aria-label="Select a station">
            ${stations.map(station =>
              `<button type="button" data-station="${station.id}" aria-controls="current-station" aria-pressed="${station === selected}">
                <span>${displays[station.id].label}</span>
              </button>`,
            ).join('')}
          </div>
        </div>
        <p class="stationStatus" role="status"></p>
      </div>
    </section>`;
  }

  function mountStations(stations, money) {
    const section = document.querySelector('.stationExperience');
    if (!section) return;
    const sceneFrame = section.querySelector('.stationStage');
    const stage = section.querySelector('.stationCanvas');
    const poster = section.querySelector('.stationPoster');
    const details = section.querySelector('.stationDetails');
    const status = section.querySelector('.stationStatus');
    const tabs = [...section.querySelectorAll('[data-station]')];
    let selected = 0;
    let swipeStart;
    let studio;

    function select(index) {
      const next = (index + stations.length) % stations.length;
      if (selected === next) return;
      selected = next;
      const station = stations[next];
      const display = displays[station.id];
      const duration = Number(Object.keys(station.prices)[0]);
      section.style.setProperty('--station-tint', display.tint);
      poster.src = asset(stationArt[station.id]);
      details.innerHTML = sessionDetails(station, duration, money);
      tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === selected)));
      status.textContent = station.name + ' selected.';
      studio?.select(station.id, display.tint);
    }

    section.addEventListener('click', (event) => {
      const station = event.target.closest('[data-station]');
      const step = event.target.closest('[data-station-step]');
      const length = event.target.closest('[data-session-length]');
      if (station) select(tabs.indexOf(station));
      if (step) select(selected + Number(step.dataset.stationStep));
      if (length) {
        details.querySelectorAll('[data-session-length]').forEach((item) =>
          item.setAttribute('aria-pressed', String(item === length)),
        );
        details.querySelector('.sessionCTA').href =
          path('book/' + stations[selected].id) + '?duration=' + length.dataset.sessionLength;
      }
    });
    sceneFrame.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || event.target.closest('button')) return;
      swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    sceneFrame.addEventListener('pointercancel', () => { swipeStart = undefined; });
    sceneFrame.addEventListener('pointerup', (event) => {
      if (event.pointerId !== swipeStart?.id) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = undefined;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.4 * Math.abs(dy)) select(selected - Math.sign(dx));
    });

    import(path() + 'station-scene.js?v=2').then(({ mountScene }) => {
      studio = mountScene(stage, asset);
      const { id } = stations[selected];
      studio.select(id, displays[id].tint);
    }).catch(() => {});
  }

  window.Maxplay = { asset, path, stationArt, stationExperience, mountStations };
})();
