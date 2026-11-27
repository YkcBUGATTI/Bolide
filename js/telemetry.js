/* ==========================================================================
   Bugatti Bolide · Authentic 3-Zone Carbon Motorsport Display Cluster
   Modeled directly on Bolide's real LMP1 cockpit telemetry binnacle:
     - Woven carbon-fiber outer housing
     - Left Zone:  TIME / DELTA / BEST / LAP + ABS level (or AERO DOWNFORCE)
     - Center Zone: Segmented LED RPM bar (0-2-4-6-8), FUEL, Giant Gear (P/N/1-7), BOOST & km/h
     - Right Zone: 4-Corner TIRES (BAR & C°) + TC level (or BREMBO BRAKE TEMPERATURES)
     - Steering-wheel inspired ENGINE start button & DISP mode switch
   ========================================================================== */
(function () {
  'use strict';

  var mount = document.getElementById('bolideTelemetryMount');
  if (!mount) return;

  var isEn = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DRY_MASS_KG = 1450;
  var MAX_SPEED = 380;

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  var svg = el('svg', {
    viewBox: '0 0 1160 360',
    class: 'telemetry-svg',
    role: 'img',
    'aria-label': isEn ? 'Bugatti Bolide 3-Zone Carbon Motorsport Instrument Display' : '布加迪 Bolide 三分屏碳纤维赛道数字仪表台'
  }, mount);

  var defs = el('defs', null, svg);

  /* Woven Carbon Fiber Pattern for Binnacle Frame */
  var carbonPat = el('pattern', { id: 'carbonTwill', width: '8', height: '8', patternUnits: 'userSpaceOnUse' }, defs);
  el('rect', { width: '8', height: '8', fill: '#12151C' }, carbonPat);
  el('path', { d: 'M0 4 L4 0 L8 4 L4 8 Z', fill: '#1B202A' }, carbonPat);
  el('path', { d: 'M0 0 L4 4 M4 4 L8 8', stroke: 'rgba(255,255,255,0.04)', 'stroke-width': '1' }, carbonPat);

  var bezelRim = el('linearGradient', { id: 'binnacleRim', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
  el('stop', { offset: '0%', 'stop-color': '#5E6877' }, bezelRim);
  el('stop', { offset: '50%', 'stop-color': '#232934' }, bezelRim);
  el('stop', { offset: '100%', 'stop-color': '#101319' }, bezelRim);

  var lcdGrad = el('linearGradient', { id: 'lcdGlass', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
  el('stop', { offset: '0%', 'stop-color': '#090D16' }, lcdGrad);
  el('stop', { offset: '100%', 'stop-color': '#04060A' }, lcdGrad);

  /* Carbon Housing Silhouette Matching Bolide Cockpit Binnacle */
  el('rect', {
    x: '20', y: '18', width: '1120', height: '316', rx: '22',
    fill: 'url(#carbonTwill)',
    stroke: 'url(#binnacleRim)',
    'stroke-width': '3'
  }, svg);

  /* Inner Recessed LCD Visor */
  el('rect', {
    x: '42', y: '38', width: '1076', height: '276', rx: '12',
    fill: 'url(#lcdGlass)',
    stroke: 'rgba(255,255,255,0.14)',
    'stroke-width': '1.2'
  }, svg);

  /* 3-Zone Vertical Structural Dividers */
  el('line', { x1: '386', y1: '44', x2: '386', y2: '308', stroke: 'rgba(255,255,255,0.14)', 'stroke-width': '1.5' }, svg);
  el('line', { x1: '774', y1: '44', x2: '774', y2: '308', stroke: 'rgba(255,255,255,0.14)', 'stroke-width': '1.5' }, svg);

  /* ========================================================================
     LEFT SCREEN (x: 42..386) · Timing / Aero Downforce + ABS Bar
     ======================================================================== */
  /* Top status indicator blocks (Left 4 squares) */
  var leftStatusCells = [];
  for (var ls = 0; ls < 5; ls++) {
    leftStatusCells.push(el('rect', {
      x: 68 + ls * 22, y: 54, width: 17, height: 10, rx: 1.5,
      fill: 'rgba(255,255,255,0.12)', stroke: 'rgba(255,255,255,0.32)', 'stroke-width': '1'
    }, svg));
  }

  /* Left vertical segmented ABS / Aero load bar */
  var leftVertSegs = [];
  for (var lv = 0; lv < 8; lv++) {
    leftVertSegs.push(el('rect', {
      x: 68, y: 84 + lv * 18, width: 22, height: 13, rx: 1.5,
      fill: 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': '0.8'
    }, svg));
  }
  el('text', { x: 79, y: 248, 'text-anchor': 'middle', fill: 'rgba(255,255,255,0.58)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '11' }, svg).textContent = 'ABS';
  var absValTxt = el('text', { x: 79, y: 280, 'text-anchor': 'middle', fill: '#3A7BFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '28' }, svg);
  absValTxt.textContent = '4';

  /* Page A (Timing & Delta) vs Page B (Aero Downforce & Mass Ratio) */
  var leftTimingGroup = el('g', null, svg);
  el('text', { x: 362, y: 66, 'text-anchor': 'end', fill: 'rgba(255,255,255,0.62)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '13', 'letter-spacing': '1.5' }, leftTimingGroup).textContent = 'TIME';
  var lapTimeTxt = el('text', { x: 362, y: 112, 'text-anchor': 'end', fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '40', 'letter-spacing': '1' }, leftTimingGroup);
  lapTimeTxt.textContent = '1:15.05';

  el('text', { x: 122, y: 166, fill: 'rgba(255,255,255,0.54)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '14' }, leftTimingGroup).textContent = 'DELTA';
  var deltaTxt = el('text', { x: 362, y: 168, 'text-anchor': 'end', fill: '#3A7BFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '28' }, leftTimingGroup);
  deltaTxt.textContent = '-0.23';

  el('text', { x: 122, y: 222, fill: 'rgba(255,255,255,0.54)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '14' }, leftTimingGroup).textContent = 'BEST';
  el('text', { x: 362, y: 224, 'text-anchor': 'end', fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '28' }, leftTimingGroup).textContent = '01:45.80';

  el('text', { x: 280, y: 280, 'text-anchor': 'end', fill: 'rgba(255,255,255,0.54)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '14' }, leftTimingGroup).textContent = 'LAP';
  el('text', { x: 362, y: 280, 'text-anchor': 'end', fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '30' }, leftTimingGroup).textContent = '03';

  var leftAeroGroup = el('g', { opacity: '0' }, svg);
  el('text', { x: 362, y: 66, 'text-anchor': 'end', fill: '#6CA0FF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '13', 'letter-spacing': '1.5' }, leftAeroGroup).textContent = 'DOWNFORCE';
  var aeroKgTxt = el('text', { x: 362, y: 116, 'text-anchor': 'end', fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '44' }, leftAeroGroup);
  aeroKgTxt.textContent = '0 kg';

  el('text', { x: 122, y: 168, fill: 'rgba(255,255,255,0.54)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '14' }, leftAeroGroup).textContent = 'RATIO';
  var aeroRatioTxt = el('text', { x: 362, y: 170, 'text-anchor': 'end', fill: '#3A7BFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '26' }, leftAeroGroup);
  aeroRatioTxt.textContent = '0.00× DRY';

  el('text', { x: 122, y: 222, fill: 'rgba(255,255,255,0.54)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '14' }, leftAeroGroup).textContent = 'BALANCE';
  var aeroBalanceTxt = el('text', { x: 362, y: 224, 'text-anchor': 'end', fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '24' }, leftAeroGroup);
  aeroBalanceTxt.textContent = '42% F / 58% R';

  el('text', { x: 122, y: 276, fill: 'rgba(255,255,255,0.54)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '14' }, leftAeroGroup).textContent = 'CONFIG';
  var aeroTrimTxt = el('text', { x: 362, y: 278, 'text-anchor': 'end', fill: '#6CA0FF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '20' }, leftAeroGroup);
  aeroTrimTxt.textContent = 'cW×A 1.30';

  /* ========================================================================
     CENTER SCREEN (x: 386..774) · 0-2-4-6-8 RPM LED Bar · FUEL · GEAR · BOOST
     ======================================================================== */
  /* 0 2 4 6 8 Labels */
  var rpmTicks = [
    { label: '0', x: 422, red: false },
    { label: '2', x: 500, red: false },
    { label: '4', x: 580, red: false },
    { label: '6', x: 660, red: false },
    { label: '8', x: 742, red: true }
  ];
  rpmTicks.forEach(function (t) {
    if (t.red) {
      el('rect', { x: t.x - 13, y: 50, width: 26, height: 22, rx: 3, fill: '#D91E36' }, svg);
    }
    el('text', {
      x: t.x, y: 67, 'text-anchor': 'middle',
      fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '17'
    }, svg).textContent = t.label;
  });

  /* 24 Segmented Horizontal RPM LEDs across center screen */
  var rpmLeds = [];
  var LED_COUNT = 24;
  for (var li = 0; li < LED_COUNT; li++) {
    var lx = 410 + li * 14.3;
    rpmLeds.push(el('rect', {
      x: lx, y: 78, width: 11, height: 15, rx: 1.5,
      fill: 'rgba(255,255,255,0.09)'
    }, svg));
  }

  /* Left: FUEL Column */
  var fuelLabel = el('text', { x: 432, y: 124, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '22' }, svg);
  fuelLabel.textContent = '50l';
  el('rect', { x: 414, y: 136, width: 36, height: 122, fill: 'rgba(255,255,255,0.06)', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': '1' }, svg);
  el('rect', { x: 416, y: 184, width: 32, height: 72, fill: '#2E72FF' }, svg);
  el('text', { x: 432, y: 286, 'text-anchor': 'middle', fill: 'rgba(255,255,255,0.66)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '13', 'letter-spacing': '1.2' }, svg).textContent = 'FUEL';

  /* Center: Giant Crimson GEAR ('P' / 'N' / '1'-'7') + Crisp Speed Pill */
  var gearText = el('text', {
    x: 580, y: 234, 'text-anchor': 'middle',
    fill: '#D91E36', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '140'
  }, svg);
  gearText.textContent = 'P';
  el('text', { x: 580, y: 262, 'text-anchor': 'middle', fill: 'rgba(255,255,255,0.68)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '13', 'letter-spacing': '1.6' }, svg).textContent = 'GEAR';

  var speedCenterTxt = el('text', {
    x: 580, y: 294, 'text-anchor': 'middle',
    fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '22', 'letter-spacing': '2'
  }, svg);
  speedCenterTxt.textContent = '000 km/h';

  /* Right: BOOST Column */
  var boostValTxt = el('text', { x: 724, y: 124, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '21' }, svg);
  boostValTxt.textContent = '0.00';
  el('rect', { x: 706, y: 136, width: 36, height: 122, fill: 'rgba(255,255,255,0.06)', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': '1' }, svg);
  var boostBarRect = el('rect', { x: 708, y: 256, width: 32, height: 0, fill: '#3A7BFF' }, svg);
  el('text', { x: 724, y: 286, 'text-anchor': 'middle', fill: 'rgba(255,255,255,0.66)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '13', 'letter-spacing': '1.2' }, svg).textContent = 'BOOST';

  /* ========================================================================
     RIGHT SCREEN (x: 774..1118) · TIRES (or BRAKE TEMPERATURES) + TC Bar
     ======================================================================== */
  /* Top status indicator blocks (Right 5 squares) */
  for (var rs = 0; rs < 5; rs++) {
    el('rect', {
      x: 966 + rs * 22, y: 54, width: 17, height: 10, rx: 1.5,
      fill: rs === 4 ? '#D91E36' : 'rgba(255,255,255,0.12)',
      stroke: 'rgba(255,255,255,0.32)', 'stroke-width': '1'
    }, svg);
  }

  /* Right vertical segmented TC bar */
  var rightVertSegs = [];
  for (var rv = 0; rv < 8; rv++) {
    rightVertSegs.push(el('rect', {
      x: 1068, y: 84 + rv * 18, width: 22, height: 13, rx: 1.5,
      fill: 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': '0.8'
    }, svg));
  }
  el('text', { x: 1079, y: 248, 'text-anchor': 'middle', fill: 'rgba(255,255,255,0.58)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '11' }, svg).textContent = 'TC';
  el('text', { x: 1079, y: 280, 'text-anchor': 'middle', fill: '#3A7BFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '28' }, svg).textContent = '4';

  /* Page A: TIRES (Matches 01_BUGATTI_Bolide_Interior.avif) */
  var rightTiresGroup = el('g', null, svg);
  el('text', { x: 798, y: 66, fill: 'rgba(255,255,255,0.62)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '13', 'letter-spacing': '1.5' }, rightTiresGroup).textContent = 'TIRES';

  /* Subtle geometric axle crosslines (purely instrumentation ticks, NOT a car!) */
  el('line', { x1: 924, y1: 102, x2: 924, y2: 242, stroke: 'rgba(255,255,255,0.14)', 'stroke-width': '1' }, rightTiresGroup);
  el('line', { x1: 896, y1: 122, x2: 952, y2: 122, stroke: 'rgba(255,255,255,0.18)', 'stroke-width': '1.2' }, rightTiresGroup);
  el('line', { x1: 896, y1: 214, x2: 952, y2: 214, stroke: 'rgba(255,255,255,0.18)', 'stroke-width': '1.2' }, rightTiresGroup);

  var tireCoords = [
    { x: 882, y: 122, anchor: 'end', bar: '2.22', temp: '85C°' },
    { x: 966, y: 122, anchor: 'start', bar: '2.30', temp: '85C°' },
    { x: 882, y: 214, anchor: 'end', bar: '2.18', temp: '81C°' },
    { x: 966, y: 214, anchor: 'start', bar: '2.25', temp: '110C°' }
  ];
  var tireTempTxts = [];
  tireCoords.forEach(function (tc) {
    el('text', { x: tc.x, y: tc.y, 'text-anchor': tc.anchor, fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '26' }, rightTiresGroup).textContent = tc.bar;
    var tt = el('text', { x: tc.x, y: tc.y + 24, 'text-anchor': tc.anchor, fill: '#3A7BFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '18' }, rightTiresGroup);
    tt.textContent = tc.temp;
    tireTempTxts.push(tt);
  });
  el('text', { x: 924, y: 280, 'text-anchor': 'middle', fill: 'rgba(255,255,255,0.58)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '14', 'letter-spacing': '1.5' }, rightTiresGroup).textContent = 'BAR';

  /* Page B: BRAKE TEMPERATURES (Matches doc05-driversview.webp!) */
  var rightBrakesGroup = el('g', { opacity: '0' }, svg);
  el('text', { x: 798, y: 66, fill: '#FF6B4A', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '13', 'letter-spacing': '1.4' }, rightBrakesGroup).textContent = 'BRAKE TEMPERATURES';

  var brakeLabels = [
    { name: 'FRONT LEFT', x: 882, y: 112, anchor: 'end' },
    { name: 'FRONT RIGHT', x: 966, y: 112, anchor: 'start' },
    { name: 'REAR LEFT', x: 882, y: 204, anchor: 'end' },
    { name: 'REAR RIGHT', x: 966, y: 204, anchor: 'start' }
  ];
  var brakeTempTxts = [];
  brakeLabels.forEach(function (bl) {
    el('text', { x: bl.x, y: bl.y, 'text-anchor': bl.anchor, fill: 'rgba(255,255,255,0.54)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '10' }, rightBrakesGroup).textContent = bl.name;
    var bt = el('text', { x: bl.x, y: bl.y + 30, 'text-anchor': bl.anchor, fill: '#FFFFFF', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '28' }, rightBrakesGroup);
    bt.textContent = '90°';
    brakeTempTxts.push(bt);
  });
  el('text', { x: 924, y: 280, 'text-anchor': 'middle', fill: 'rgba(255,255,255,0.58)', 'font-family': 'BUGATTI Mono, monospace', 'font-size': '12', 'letter-spacing': '1.4' }, rightBrakesGroup).textContent = 'BREMBO C-C 390 MM';

  /* ========================================================================
     State Machine & Physical Synchronization
     ======================================================================== */
  var state = {
    ignited: false,
    dispMode: 'timing',   /* 'timing' | 'aero' */
    aeroTrim: 'track',    /* 'track' (1.30) | 'speed' (1.22) */
    speed: 0,
    targetSpeed: 0,
    rpm: 0,
    targetRpm: 0,
    braking: false,
    brakeHeat: 0,
    visible: false,
    userTouched: false,
    waking: false,
    wakePhase: 0
  };

  var engineBtn = document.getElementById('engineStartBtn');
  var dispBtn = document.getElementById('dispSwitchBtn');
  var slider = document.getElementById('telSpeedSlider');
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-aero-mode]'));
  var presetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-speed-preset]'));
  var brakeBtn = document.getElementById('brakeTestBtn');

  function syncSlider(spd) {
    if (!slider) return;
    slider.value = String(Math.round(spd));
    slider.style.setProperty('--pct', ((spd / MAX_SPEED) * 100).toFixed(1) + '%');
  }

  function speedToGear(spd, ignited) {
    if (!ignited) return 'P';
    if (spd < 2) return 'N';
    if (spd < 55) return '1';
    if (spd < 110) return '2';
    if (spd < 168) return '3';
    if (spd < 228) return '4';
    if (spd < 285) return '5';
    if (spd < 335) return '6';
    return '7';
  }

  function speedToRpm(spd, ignited) {
    if (!ignited) return 0;
    if (spd <= 0) return 950;
    return 950 + (spd / MAX_SPEED) * 6850;
  }

  function syncDispVisibility() {
    var showAero = state.dispMode === 'aero' || state.braking;
    leftTimingGroup.setAttribute('opacity', showAero ? '0' : '1');
    leftAeroGroup.setAttribute('opacity', showAero ? '1' : '0');
    rightTiresGroup.setAttribute('opacity', showAero ? '0' : '1');
    rightBrakesGroup.setAttribute('opacity', showAero ? '1' : '0');
    if (dispBtn) dispBtn.classList.toggle('is-active', state.dispMode === 'aero');
  }

  function syncEngineBtn() {
    if (!engineBtn) return;
    engineBtn.classList.toggle('is-ignited', state.ignited);
    engineBtn.setAttribute('aria-pressed', state.ignited ? 'true' : 'false');
  }

  function renderDisplay() {
    var spd = Math.max(0, Math.min(MAX_SPEED, state.speed));
    var norm = spd / MAX_SPEED;
    var peakDf = state.aeroTrim === 'track' ? 3000 : 2680;
    var dfKg = Math.round(peakDf * norm * norm);
    var frontPct = state.aeroTrim === 'track' ? 42 : 44;
    if (state.braking) frontPct = Math.min(45, frontPct + 3);
    var rearPct = 100 - frontPct;

    /* Center Gear, Speed & Boost */
    gearText.textContent = state.waking ? 'P' : speedToGear(spd, state.ignited);
    speedCenterTxt.textContent = String(Math.round(spd)).padStart(3, '0') + ' km/h';

    var boostBar = state.ignited ? Math.max(0, ((state.rpm - 1100) / 6700) * 1.85) : 0;
    boostValTxt.textContent = boostBar.toFixed(2);
    var boostH = Math.round((boostBar / 2.0) * 118);
    boostBarRect.setAttribute('y', String(256 - boostH));
    boostBarRect.setAttribute('height', String(boostH));

    /* 24 Segmented Horizontal RPM LEDs */
    var litLeds = Math.round((Math.min(8000, state.rpm) / 8000) * LED_COUNT);
    for (var i = 0; i < LED_COUNT; i++) {
      var fill = 'rgba(255,255,255,0.09)';
      if (i < litLeds) {
        fill = i >= 20 ? '#D91E36' : (i >= 14 ? '#FFFFFF' : '#2E72FF');
      }
      rpmLeds[i].setAttribute('fill', fill);
    }

    /* Left Aero Readouts */
    aeroKgTxt.textContent = dfKg.toLocaleString('en-US') + ' kg';
    aeroRatioTxt.textContent = (dfKg / DRY_MASS_KG).toFixed(2) + '× DRY';
    aeroBalanceTxt.textContent = frontPct + '% F / ' + rearPct + '% R';
    aeroTrimTxt.textContent = state.braking ? 'BRAKE CAP' : ('cW×A ' + (state.aeroTrim === 'track' ? '1.30' : '1.22'));

    /* Left & Right Vertical Segmented Bars */
    var activeAeroBars = Math.round((dfKg / 3000) * 8);
    var activeBrakeBars = state.braking ? 8 : Math.round(norm * 5);
    for (var b = 0; b < 8; b++) {
      var idxFromBottom = 7 - b;
      leftVertSegs[idxFromBottom].setAttribute('fill', b < activeBrakeBars ? '#3A7BFF' : 'rgba(255,255,255,0.08)');
      rightVertSegs[idxFromBottom].setAttribute('fill', b < activeAeroBars ? '#3A7BFF' : 'rgba(255,255,255,0.08)');
    }

    /* Left Timing Delta updates subtly with speed */
    if (spd > 5) {
      var simDelta = -0.05 - norm * 1.42;
      deltaTxt.textContent = simDelta.toFixed(2);
    } else {
      deltaTxt.textContent = '-0.23';
    }

    /* Right Brake Temps & Tire Temps */
    var h = state.brakeHeat;
    var fC = Math.round(90 + h * 860);
    var rC = Math.round(90 + h * 720);
    var tColor = h > 0.45 ? '#FF6B4A' : '#FFFFFF';
    brakeTempTxts.forEach(function (bt, idx) {
      bt.textContent = (idx < 2 ? fC : rC) + '°';
      bt.setAttribute('fill', tColor);
    });

    syncDispVisibility();
  }

  var rafId = null;
  var lastTs = performance.now();

  function tick(ts) {
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (state.waking) {
      state.wakePhase += dt * 1.3;
      var tri = state.wakePhase < 0.4 ? state.wakePhase / 0.4 : (1 - state.wakePhase) / 0.6;
      if (state.wakePhase >= 1) {
        state.waking = false;
        state.rpm = state.ignited ? 950 : 0;
        state.speed = 0;
      } else {
        var eased = Math.max(0, Math.sin(Math.max(0, Math.min(1, tri)) * Math.PI * 0.5));
        state.rpm = eased * 8000;
        state.speed = 0; /* Physical: P gear => 000 km/h */
      }
    } else if (state.braking) {
      state.targetSpeed = Math.max(0, state.targetSpeed - 155 * dt);
      state.speed += (state.targetSpeed - state.speed) * Math.min(1, dt * 10);
      state.targetRpm = speedToRpm(state.speed, true);
      state.rpm += (state.targetRpm - state.rpm) * Math.min(1, dt * 10);
      state.brakeHeat = Math.min(1, state.brakeHeat + dt * 0.65);
      syncSlider(state.speed);
      if (state.speed <= 1) {
        state.speed = 0;
        state.targetSpeed = 0;
        state.targetRpm = 950;
        state.braking = false;
        if (brakeBtn) brakeBtn.classList.remove('is-braking');
      }
    } else {
      var lerp = 1 - Math.exp(-9 * dt);
      state.speed += (state.targetSpeed - state.speed) * lerp;
      state.targetRpm = speedToRpm(state.speed, state.ignited);
      state.rpm += (state.targetRpm - state.rpm) * lerp;
      if (Math.abs(state.targetSpeed - state.speed) < 0.3) state.speed = state.targetSpeed;
      if (Math.abs(state.targetRpm - state.rpm) < 5) state.rpm = state.targetRpm;
      var ambientHeat = (state.speed / MAX_SPEED) * 0.35;
      state.brakeHeat += (ambientHeat - state.brakeHeat) * Math.min(1, dt * 0.5);
    }

    renderDisplay();
    if (state.visible) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (prefersReduced) { renderDisplay(); return; }
    if (!rafId && state.visible) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  var wakeDone = false;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        state.visible = en.isIntersecting;
        if (state.visible) {
          if (!wakeDone && !prefersReduced && !state.userTouched) {
            wakeDone = true;
            state.waking = true;
            state.wakePhase = 0;
          }
          startLoop();
        } else {
          if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        }
      });
    }, { threshold: 0.15 });
    io.observe(mount);
  } else {
    state.visible = true;
    startLoop();
  }

  function applySpeed(val) {
    state.userTouched = true;
    state.waking = false;
    state.braking = false;
    if (brakeBtn) brakeBtn.classList.remove('is-braking');
    if (!state.ignited) {
      state.ignited = true;
      syncEngineBtn();
    }
    state.targetSpeed = Math.max(0, Math.min(MAX_SPEED, val));
    syncSlider(state.targetSpeed);
    presetBtns.forEach(function (b) {
      var p = parseInt(b.getAttribute('data-speed-preset'), 10);
      b.classList.toggle('is-active', Math.abs(state.targetSpeed - p) <= 2);
    });
    if (prefersReduced) {
      state.speed = state.targetSpeed;
      state.rpm = speedToRpm(state.speed, state.ignited);
      state.brakeHeat = (state.speed / MAX_SPEED) * 0.35;
      renderDisplay();
    }
  }

  if (engineBtn) {
    engineBtn.addEventListener('click', function () {
      state.userTouched = true;
      state.ignited = !state.ignited;
      state.braking = false;
      if (brakeBtn) brakeBtn.classList.remove('is-braking');
      if (state.ignited) {
        state.waking = true;
        state.wakePhase = 0;
        state.targetSpeed = 0;
      } else {
        state.waking = false;
        state.targetSpeed = 0;
        presetBtns.forEach(function (b) { b.classList.remove('is-active'); });
      }
      syncSlider(state.targetSpeed);
      syncEngineBtn();
      if (prefersReduced) {
        state.speed = 0;
        state.rpm = state.ignited ? 950 : 0;
        renderDisplay();
      }
    });
  }

  if (dispBtn) {
    dispBtn.addEventListener('click', function () {
      state.userTouched = true;
      state.dispMode = state.dispMode === 'timing' ? 'aero' : 'timing';
      syncDispVisibility();
    });
  }

  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.userTouched = true;
      state.waking = false;
      state.aeroTrim = btn.getAttribute('data-aero-mode') === 'speed' ? 'speed' : 'track';
      state.dispMode = 'aero';
      modeBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      renderDisplay();
    });
  });

  presetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySpeed(parseInt(btn.getAttribute('data-speed-preset'), 10));
    });
  });

  if (slider) {
    slider.addEventListener('input', function () {
      applySpeed(parseInt(slider.value, 10) || 0);
    });
  }

  if (brakeBtn) {
    brakeBtn.addEventListener('click', function () {
      state.userTouched = true;
      state.waking = false;
      state.ignited = true;
      state.dispMode = 'aero';
      syncEngineBtn();
      if (state.speed < 120) {
        state.speed = 300;
        state.targetSpeed = 300;
        state.rpm = speedToRpm(300, true);
      }
      state.braking = true;
      brakeBtn.classList.add('is-braking');
      presetBtns.forEach(function (b) { b.classList.remove('is-active'); });
      if (prefersReduced) {
        state.speed = 0;
        state.targetSpeed = 0;
        state.rpm = 950;
        state.brakeHeat = 0.96;
        state.braking = false;
        brakeBtn.classList.remove('is-braking');
        syncSlider(0);
        renderDisplay();
      }
    });
  }

  syncEngineBtn();
  renderDisplay();
})();
