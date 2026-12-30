/* FilamentOS v7.0.3 — Unfilled Technical Dashed Cards for Hardware & Spare Parts in Transit (Clear Separation from Color-Filled Filament) */
(() => {
  'use strict';

  // Опционально: вставьте сюда ваш URL веб-приложения Google Apps Script (/exec),
  // чтобы не вводить его на телефоне и ПК вручную.
  const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxmiOs1UIZJ3Bsr3IwQsY6ab2TlyZiB-82SKrfRmoMEz9kJmyM8YUpYVoKsfao7egItag/exec';

  const STORAGE_KEY = 'filament_os_state_v2';
  const LEGACY_KEY = 'filament_os_state_v1';
  const CLOUD_CFG_KEY = 'filament_os_gsheets_cloud_v1';
  const UI_PREFS_KEY = 'filament_os_ui_prefs_v1';
  const TRANSIT_DRAFT_KEY = 'filament_os_transit_draft_v1';
  const MAX_HISTORY = 200;

  const CYR_LAT_TWINS = {
    'а': 'a', 'в': 'b', 'с': 'c', 'е': 'e', 'н': 'h', 'к': 'k',
    'м': 'm', 'о': 'o', 'р': 'p', 'т': 't', 'у': 'y', 'х': 'x'
  };

  const TARE_PRESETS = [
    { label: 'Стандарт пластик (200 г)', grams: 200 },
    { label: 'Bambu Lab пластик (250 г)', grams: 250 },
    { label: 'KEXCELLED пластик (220 г)', grams: 220 },
    { label: 'LB / San Ci / Tian Ran (210 г)', grams: 210 },
    { label: 'SUNLU / JAYO пластик (200 г)', grams: 200 },
    { label: 'Polymaker картон (140 г)', grams: 140 },
    { label: 'Без тары / Refill (0 г)', grams: 0 }
  ];

  const BAMBU_MAINT_TEMPLATES = {
    'A1 mini': [
      { title: 'Смазка направляющих X и Y (масло)', intervalDays: 14, intervalHours: 150, note: 'Очистить салфеткой и нанести смазочное масло' },
      { title: 'Смазка винта оси Z (густая смазка)', intervalDays: 30, intervalHours: 300, note: 'Нанести тонкий слой густой смазки на ходовой винт Z' },
      { title: 'Проверка резака филамента и силиконового носка', intervalDays: 30, intervalHours: 300, note: 'Проверить остроту лезвия и состояние носка' },
      { title: 'Проверка трубок PTFE и натяжения ремней', intervalDays: 60, intervalHours: 500, note: 'Осмотреть изгибы PTFE и ремни X/Y' }
    ],
    'A2L Combo': [
      { title: 'Смазка направляющих X и Y (масло)', intervalDays: 14, intervalHours: 150, note: 'Очистить рельсы X/Y салфеткой и нанести смазочное масло' },
      { title: 'Смазка винтов оси Z (густая смазка)', intervalDays: 30, intervalHours: 300, note: 'Удалить старую смазку и нанести свежую густую смазку' },
      { title: 'Проверка резака филамента, сопла и носка', intervalDays: 30, intervalHours: 300, note: 'Осмотреть лезвие резака, очиститель и силиконовый носок' },
      { title: 'Проверка трубок PTFE, хаба и натяжения ремней', intervalDays: 60, intervalHours: 500, note: 'Осмотреть изгибы PTFE и автонатяжение ремней' }
    ],
    'A1': [
      { title: 'Смазка направляющих X и Y (масло)', intervalDays: 14, intervalHours: 150, note: 'Очистить салфеткой и нанести смазочное масло Bambu/машинное' },
      { title: 'Смазка винта оси Z (густая смазка)', intervalDays: 30, intervalHours: 300, note: 'Нанести тонкий слой густой смазки на ходовой винт Z' },
      { title: 'Проверка резака филамента и силиконового носка', intervalDays: 30, intervalHours: 300, note: 'Убедиться в остроте лезвия и целостности носка хотэнда' },
      { title: 'Проверка трубок PTFE и натяжения ремней', intervalDays: 60, intervalHours: 500, note: 'Осмотреть изгибы PTFE, проверить автонатяжение ремней' }
    ],
    'P1S': [
      { title: 'Чистка карбоновых стержней X (спирт IPA, без смазки!)', intervalDays: 14, intervalHours: 150, note: 'Протереть безворсовой салфеткой с изопропиловым спиртом, НЕ смазывать!' },
      { title: 'Чистка и смазка 3 винтов оси Z', intervalDays: 30, intervalHours: 300, note: 'Удалить старую смазку и нанести свежую густую смазку' },
      { title: 'Проверка резака, сопла и очистителя (nozzle wiper)', intervalDays: 30, intervalHours: 300, note: 'Осмотреть ролик очистителя, резак и силиконовый носок' },
      { title: 'Чистка вентиляторов, угольного фильтра и PTFE', intervalDays: 60, intervalHours: 500, note: 'Продуть кулеры, проверить состояние PTFE и натяжение ремней' }
    ],
    'P1P': [
      { title: 'Чистка карбоновых стержней X (спирт IPA, без смазки!)', intervalDays: 14, intervalHours: 150, note: 'Протереть салфеткой со спиртом, не смазывать!' },
      { title: 'Чистка и смазка 3 винтов оси Z', intervalDays: 30, intervalHours: 300, note: 'Очистить винты и нанести свежую густую смазку' },
      { title: 'Проверка резака, сопла и очистителя (nozzle wiper)', intervalDays: 30, intervalHours: 300, note: 'Проверить ролик очистителя и лезвие резака' },
      { title: 'Чистка вентиляторов и проверка PTFE', intervalDays: 60, intervalHours: 500, note: 'Продуть кулеры и осмотреть трубку PTFE' }
    ],
    'X1C': [
      { title: 'Чистка карбоновых стержней X и лидара (IPA)', intervalDays: 14, intervalHours: 150, note: 'Стержни и линзу LiDAR протереть изопропиловым спиртом, без смазки!' },
      { title: 'Чистка и смазка 3 винтов оси Z', intervalDays: 30, intervalHours: 300, note: 'Очистить и нанести свежую густую смазку' },
      { title: 'Проверка резака, носка и очистителя сопла', intervalDays: 30, intervalHours: 300, note: 'Осмотреть резак, сопло и силиконовый носок' },
      { title: 'Проверка фильтра, вентиляторов и трубок PTFE', intervalDays: 60, intervalHours: 500, note: 'Заменить угольный фильтр при необходимости, проверить PTFE' }
    ],
    'H2D': [
      { title: 'Очистка и смазка направляющих осей X/Y', intervalDays: 21, intervalHours: 200, note: 'По регламенту Bambu Lab H2D' },
      { title: 'Чистка и смазка винтов оси Z', intervalDays: 30, intervalHours: 300, note: 'Удалить пыль и обновить густую смазку' },
      { title: 'Проверка резаков, носков и очистителей сопел', intervalDays: 30, intervalHours: 300, note: 'Проверить оба хотэнда и очиститель' },
      { title: 'Проверка фильтрации, вентиляторов и PTFE', intervalDays: 60, intervalHours: 500, note: 'Осмотреть тракты подачи и фильтры' }
    ],
    'Другой': [
      { title: 'Чистка и смазка направляющих и винтов', intervalDays: 30, intervalHours: 250, note: 'Проверить люфты и смазать оси' },
      { title: 'Проверка сопла, ремней и PTFE', intervalDays: 60, intervalHours: 500, note: 'Осмотреть износ расходников' }
    ]
  };

  const PART_QUICK_PRESETS = [
    { name: 'Сопло 0.4 мм (закалённое)', compat: 'A1 mini / A2L Combo', price: 3500, min: 1 },
    { name: 'Резак филамента (лезвие)', compat: 'Все Bambu', price: 450, min: 2 },
    { name: 'Силиконовый носок хотэнда', compat: 'Все Bambu', price: 350, min: 2 },
    { name: 'Трубка PTFE (4×2.5 мм)', compat: 'Все Bambu', price: 600, min: 2 },
    { name: 'Очиститель сопла (Wiper)', compat: 'A1 mini / A2L Combo', price: 500, min: 2 },
    { name: 'Пластина Textured PEI', compat: 'A1 mini / A2L Combo', price: 5500, min: 1 },
    { name: 'Смазка осей / винтов Z', compat: 'Все Bambu', price: 900, min: 1 }
  ];

  const DEFAULT_STATE = {
    version: 4,
    updatedAt: 0,
    spools: [
      { id: 'F-01', mat: 'PLA', finish: 'Matte', color: 'Чёрный', hex: '#1f2328', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 350, price: 3100, note: 'Корпуса, рамки', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-02', mat: 'PLA', finish: 'Matte', color: 'Белый', hex: '#f4f4f0', brand: 'Склад', initial: 1000, net: 800, reserved: 0, tare: 200, min: 350, price: 3100, note: 'Плафоны, циферблаты', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-03', mat: 'PLA', finish: 'Базовый', color: 'Красный', hex: '#dc2626', brand: 'Склад', initial: 1000, net: 800, reserved: 0, tare: 200, min: 250, price: 2700, note: 'Логотипы, акценты', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-04', mat: 'PLA', finish: 'Базовый', color: 'Жёлтый', hex: '#eab308', brand: 'Склад', initial: 1000, net: 900, reserved: 0, tare: 200, min: 250, price: 2700, note: 'Акценты', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-05', mat: 'PLA', finish: 'Базовый', color: 'Голубой', hex: '#38bdf8', brand: 'Склад', initial: 1000, net: 900, reserved: 0, tare: 200, min: 250, price: 2700, note: 'Акценты', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-06', mat: 'PETG', finish: 'Прозрачный', color: 'Прозрачный', hex: '#e2e8f0', brand: 'Склад', initial: 1000, net: 800, reserved: 0, tare: 200, min: 350, price: 2000, note: 'Рассеиватели ламп', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-07', mat: 'PLA', finish: 'Базовый', color: 'Чёрный', hex: '#111827', brand: 'Склад', initial: 1000, net: 500, reserved: 0, tare: 200, min: 350, price: 2700, note: 'База / черновики', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-08', mat: 'TPU', finish: '95A', color: 'Чёрный', hex: '#18181b', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 250, price: 3800, note: 'Накладки на дно ламп', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-09', mat: 'TPU', finish: '95A', color: 'Белый', hex: '#f8fafc', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 250, price: 3800, note: 'Накладки, чехлы', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-10', mat: 'PETG', finish: 'Базовый', color: 'Белый', hex: '#ffffff', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 350, price: 1800, note: 'Корпуса, рассеиватели', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-11', mat: 'PETG', finish: 'Прозрачный', color: 'Прозрачный голубой', hex: '#60a5fa', brand: 'CAIGE (彩格)', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 250, price: 2360, note: 'Декор, техдетали', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-12', mat: 'PETG', finish: 'Прозрачный', color: 'Чистый прозрачный', hex: '#f1f5f9', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 350, price: 2000, note: 'Рассеиватели ламп', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-13', mat: 'PETG', finish: 'Базовый', color: 'Серый', hex: '#64748b', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 350, price: 1800, note: 'Корпуса, крепления', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-14', mat: 'PETG', finish: 'Базовый', color: 'Белая кость', hex: '#efe8d8', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 350, price: 1800, note: 'Тёплые корпуса часов', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-15', mat: 'PETG', finish: 'Базовый', color: 'Ярко-оранжевый', hex: '#f97316', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 250, price: 1800, note: 'Акценты, защёлки', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-16', mat: 'PLA', finish: 'Matte', color: 'Зелёный армейский', hex: '#4d5d42', brand: 'Склад', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 250, price: 3100, note: 'Интерьерные лампы', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-17', mat: 'PLA', finish: 'Мраморный', color: 'Мраморный', hex: '#d6d3d1', brand: 'B.BAMBOO', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 250, price: 3400, note: 'Закалённое сопло 0.4/0.6', lastDried: '', flow: '', kFactor: '' },
      { id: 'F-18', mat: 'PLA', finish: 'Silk', color: 'Разноцветный Candy', hex: '#ec4899', brand: 'PLA+ Silk', initial: 1000, net: 1000, reserved: 0, tare: 200, min: 250, price: 3000, note: 'Декор', lastDried: '', flow: '', kFactor: '' }
    ],
    hardware: [
      { id: 'H-01', name: 'LED-модуль MH001', qty: 10, min: 5, price: 2500, platform: 'Pinduoduo', note: 'Светильники' },
      { id: 'H-02', name: 'Часовой механизм', qty: 8, min: 4, price: 800, platform: 'Pinduoduo', note: 'Настенные часы' },
      { id: 'H-03', name: 'Цоколь E14/E27 + провод', qty: 6, min: 3, price: 1200, platform: 'Kaspi', note: 'Настольные лампы' },
      { id: 'H-04', name: 'Магниты (набор)', qty: 20, min: 10, price: 300, platform: 'Ozon', note: 'Крышки, крепления' },
      { id: 'H-05', name: 'Упаковка / коробка', qty: 15, min: 10, price: 450, platform: 'Kaspi', note: 'Отправка заказов' }
    ],
    transit: [
      { id: 'T-01', kind: 'filament', date: '2026-12-13', mat: 'PETG', finish: 'Базовый', color: 'Серый', hex: '#64748b', brand: 'SUNLU (Refill)', qty: 1, gramsPerRoll: 1000, price: 2561, platform: 'Pinduoduo', track: '', eta: '2026-12-26', note: 'Пример заказа — нажмите Принять' }
    ],
    toBuy: [
      { id: 'B-01', priority: 'high', platform: 'Pinduoduo', mat: 'PETG', finish: 'Matte', color: 'Чёрный', hex: '#18181b', brand: 'Lan Bo Da Yin (LB)', cnQuery: '兰博 PETG 哑光 黑色', qty: 1, price: 2200, note: 'Основания ламп, таблички, часы' },
      { id: 'B-02', priority: 'high', platform: 'Pinduoduo', mat: 'PLA', finish: 'Matte', color: 'Пастельный беж (LBEG)', hex: '#e5d5c0', brand: 'KEXCELLED K5 PLA M', cnQuery: 'KEXCELLED 哑光 PLA', qty: 1, price: 3550, note: 'Витринные плафоны и циферблаты' },
      { id: 'B-03', priority: 'high', platform: 'Pinduoduo', mat: 'PLA', finish: 'Matte', color: 'Пастельный зелёный / розовый', hex: '#a7c4b5', brand: 'KEXCELLED K5 PLA M', cnQuery: 'KEXCELLED 哑光 PLA', qty: 2, price: 3550, note: 'Пастельная серия светильников' },
      { id: 'B-04', priority: 'med', platform: 'Pinduoduo', mat: 'PETG', finish: 'Пастель / Полупрозр.', color: 'Макарон / Полупрозрачный', hex: '#cbd5e1', brand: 'KEXCELLED HS PETG', cnQuery: 'KEXCELLED PETG 透明', qty: 1, price: 2750, note: 'Термостойкие корпуса и рассеиватели' },
      { id: 'B-05', priority: 'med', platform: 'Pinduoduo', mat: 'PLA', finish: 'Silk', color: 'Золото (однотонный)', hex: '#d4af37', brand: 'Lan Bo Da Yin (LB)', cnQuery: '兰博 PLA 丝绸 金色', qty: 1, price: 2671, note: 'Стрелки и цифры часов' }
    ],
    calc: {
      projectName: 'Светильник MH001',
      filaments: [
        { spoolId: 'F-01', grams: 110 },
        { spoolId: 'F-06', grams: 45 }
      ],
      hardware: [
        { hwId: 'H-01', name: 'LED-модуль MH001', qty: 1, price: 2500 }
      ],
      hours: 4.5,
      hourRate: 100,
      amortRate: 100,
      scrapPct: 5,
      qty: 1,
      markup: 100
    },
    presets: [
      {
        id: 'P-1',
        name: 'Светильник MH001',
        filaments: [{ spoolId: 'F-01', grams: 110 }, { spoolId: 'F-06', grams: 45 }],
        hardware: [{ hwId: 'H-01', name: 'LED-модуль MH001', qty: 1, price: 2500 }],
        hours: 4.5,
        hourRate: 100,
        amortRate: 100,
        scrapPct: 5,
        markup: 100
      }
    ],
    history: [],
    archive: [],
    dismissedDeficits: [],
    usageByDay: {},
    parts: [],
    printers: [],
    maintenanceLogs: []
  };

  // --- Utilities ---
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeHex(val, fallback = '#94a3b8') {
    const s = String(val || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function fmtNum(n) {
    return Math.round(Number(n) || 0).toLocaleString('ru-RU');
  }

  function formatLocalIsoDate(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayIso() {
    return formatLocalIsoDate(new Date());
  }

  function currentMonthIso() {
    return todayIso().slice(0, 7);
  }

  function nowTime() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${mm}-${dd} ${d.toTimeString().slice(0, 5)}`;
  }

  function parseIsoDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  function addDaysIso(iso, deltaDays) {
    const dt = parseIsoDate(iso);
    if (!dt) return todayIso();
    dt.setDate(dt.getDate() + deltaDays);
    return formatLocalIsoDate(dt);
  }

  function getWeekStartIso(iso) {
    const dt = parseIsoDate(iso);
    if (!dt) return todayIso();
    const dow = dt.getDay(); // 0=Sun..6=Sat
    const diffToMon = dow === 0 ? -6 : (1 - dow);
    dt.setDate(dt.getDate() + diffToMon);
    return formatLocalIsoDate(dt);
  }

  function formatShortDateRu(iso) {
    if (!iso || iso.length < 10) return iso || '';
    return `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
  }

  const MONTHS_SHORT_RU = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
  const MONTHS_FULL_RU = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  function formatMonthShortRu(ym, refYear = null) {
    if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || '';
    const y = Number(ym.slice(0, 4));
    const mIdx = Number(ym.slice(5, 7)) - 1;
    const base = MONTHS_SHORT_RU[mIdx] || ym.slice(5, 7);
    if (refYear && y !== refYear) return `${base} ${String(y).slice(2)}`;
    return base;
  }

  function formatMonthFullRu(ym) {
    if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || '';
    const y = ym.slice(0, 4);
    const mIdx = Number(ym.slice(5, 7)) - 1;
    return `${MONTHS_FULL_RU[mIdx] || ym.slice(5, 7)} ${y}`;
  }

  function fmtCompactGrams(g) {
    const n = Math.round(Number(g) || 0);
    if (n <= 0) return '';
    if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}к`;
    return `${n}г`;
  }

  function daysSince(isoDate) {
    if (!isoDate) return null;
    const ms = Date.now() - new Date(isoDate + 'T00:00:00').getTime();
    if (!Number.isFinite(ms)) return null;
    return Math.floor(ms / 86400000);
  }

  function isTransparent(spool) {
    const s = `${spool.finish || ''} ${spool.color || ''}`.toLowerCase();
    return s.includes('прозр');
  }

  function shortFinish(f) {
    const s = (f || '').toLowerCase();
    if (s.includes('matte') || s.includes('мат') || /\bmate?\b/.test(s)) return 'Mat';
    if (s.includes('прозр')) return 'Прозр';
    if (s.includes('silk')) return 'Silk';
    if (s.includes('мрам')) return 'Мрам';
    if (s.includes('95a')) return '95A';
    return '';
  }

  function matBadgeClass(mat) {
    if (mat === 'PETG') return 'badge-petg';
    if (mat === 'TPU') return 'badge-tpu';
    if (mat === 'PLA') return 'badge-pla';
    return 'badge-other';
  }

  function nextSpoolIdFromList(list) {
    const maxNum = (list || []).reduce((mx, s) => {
      const m = String(s.id || '').match(/\d+/);
      const n = m ? parseInt(m[0], 10) : 0;
      return Math.max(mx, Number.isFinite(n) ? n : 0);
    }, 0);
    return `F-${String(maxNum + 1).padStart(2, '0')}`;
  }

  function nextSpoolId() {
    const archivedIds = (state.archive || []).map(a => ({ id: a.origId || '' }));
    return nextSpoolIdFromList([...state.spools, ...archivedIds]);
  }

  function nextHwIdFromList(list) {
    const maxNum = (list || []).reduce((mx, h) => {
      const m = String(h.id || '').match(/\d+/);
      const n = m ? parseInt(m[0], 10) : 0;
      return Math.max(mx, Number.isFinite(n) ? n : 0);
    }, 0);
    return `H-${String(maxNum + 1).padStart(2, '0')}`;
  }

  function normalizeItemKind(k) {
    if (k === 'hardware') return 'hardware';
    if (k === 'part') return 'part';
    return 'filament';
  }

  function isNonFilamentKind(k) {
    return k === 'hardware' || k === 'part';
  }

  function nextPartIdFromList(list) {
    const maxNum = (list || []).reduce((mx, p) => {
      const m = String(p.id || '').match(/\d+/);
      const n = m ? parseInt(m[0], 10) : 0;
      return Math.max(mx, Number.isFinite(n) ? n : 0);
    }, 0);
    return `P-${String(maxNum + 1).padStart(2, '0')}`;
  }

  function nextPartId() {
    return nextPartIdFromList(state.parts);
  }

  function nextPrinterIdFromList(list) {
    const maxNum = (list || []).reduce((mx, p) => {
      const m = String(p.id || '').match(/\d+/);
      const n = m ? parseInt(m[0], 10) : 0;
      return Math.max(mx, Number.isFinite(n) ? n : 0);
    }, 0);
    return `PR-${String(maxNum + 1).padStart(2, '0')}`;
  }

  function nextPrinterId() {
    return nextPrinterIdFromList(state.printers);
  }

  function buildDefaultMaintTasks(model, startFromToday = true, initialHours = 0) {
    const tpl = BAMBU_MAINT_TEMPLATES[model] || BAMBU_MAINT_TEMPLATES['Другой'];
    const baseDate = startFromToday ? todayIso() : '';
    const baseHours = Math.max(0, Math.round(Number(initialHours) || 0));
    const stamp = Date.now();
    return tpl.map((item, idx) => ({
      id: `MT-${stamp}-${idx}`,
      title: item.title,
      intervalDays: item.intervalDays,
      intervalHours: Math.max(0, Number(item.intervalHours) || 0),
      lastDone: baseDate,
      lastDoneHours: baseHours,
      partId: '',
      note: item.note || ''
    }));
  }

  function nextHwId() {
    return nextHwIdFromList(state.hardware);
  }

  function getOverdueDays(etaIso) {
    if (!etaIso || !/^\d{4}-\d{2}-\d{2}$/.test(etaIso)) return 0;
    const today = todayIso();
    if (etaIso >= today) return 0;
    const ms = new Date(today + 'T00:00:00').getTime() - new Date(etaIso + 'T00:00:00').getTime();
    return Number.isFinite(ms) ? Math.max(1, Math.floor(ms / 86400000)) : 0;
  }

  function getDaysUntilEta(etaIso) {
    if (!etaIso || !/^\d{4}-\d{2}-\d{2}$/.test(etaIso)) return null;
    const today = todayIso();
    const ms = new Date(etaIso + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime();
    return Number.isFinite(ms) ? Math.round(ms / 86400000) : null;
  }

  function formatEtaCountdown(etaIso) {
    const d = getDaysUntilEta(etaIso);
    if (d === null) return '';
    if (d > 0) return `через ${d} дн.`;
    if (d === 0) return 'сегодня';
    return `⚠ +${Math.abs(d)} дн.`;
  }

  function formatEtaShort(etaIso) {
    const d = getDaysUntilEta(etaIso);
    if (d === null) return '';
    if (d > 0) return `${d} дн.`;
    if (d === 0) return 'сегодня';
    return `⚠+${Math.abs(d)}д`;
  }

  function recordSpoolConsumption(spool, grams, { incrementPrints = true } = {}) {
    if (!spool) return;
    const g = Math.max(0, Math.round(Number(grams) || 0));
    const today = todayIso();
    if (!spool.createdAt) spool.createdAt = spool.firstUsed || spool.lastUsed || today;
    if (g > 0) {
      const baseConsumed = Math.max(Number(spool.totalConsumed) || 0, 0);
      spool.totalConsumed = baseConsumed + g;
      if (incrementPrints) spool.printCount = (Number(spool.printCount) || 0) + 1;
      if (!spool.firstUsed) spool.firstUsed = today;
    }
    spool.lastUsed = today;
  }

  function getSpoolStats(s) {
    const initial = Math.max(100, Number(s.initial) || 1000);
    const net = Math.max(0, Number(s.net) || 0);
    const implied = Math.max(0, initial - net);
    const consumed = Math.max(Number(s.totalConsumed) || 0, implied);
    const prints = Math.max(0, Number(s.printCount) || 0);
    const avgPrint = prints > 0 ? Math.round(consumed / prints) : 0;
    const startIso = s.firstUsed || s.createdAt || s.lastUsed || '';
    const endIso = s.archivedAt || todayIso();
    let daysActive = 0;
    if (startIso && /^\d{4}-\d{2}-\d{2}$/.test(startIso)) {
      const ms = new Date(endIso + 'T00:00:00').getTime() - new Date(startIso + 'T00:00:00').getTime();
      if (Number.isFinite(ms)) daysActive = Math.max(1, Math.floor(ms / 86400000) + 1);
    }
    const storedDays = Math.max(0, Math.round(Number(s.daysUsed) || 0));
    if (storedDays > daysActive) daysActive = storedDays;
    const hasMinBase = daysActive >= 3;
    const gramsPerDay = hasMinBase && consumed > 0 ? Number((consumed / daysActive).toFixed(1)) : 0;
    const gramsPerWeek = gramsPerDay > 0 ? Math.round(gramsPerDay * 7) : 0;
    const estDaysLeft = gramsPerDay > 0 && net > 0 ? Math.round(net / gramsPerDay) : null;
    return { consumed, prints, avgPrint, startIso, daysActive, gramsPerDay, gramsPerWeek, estDaysLeft };
  }

  function suggestFilamentPrice(mat, finish, brand) {
    const nMat = normPart(mat);
    const nFin = normPart(finish || 'Базовый');
    const nBrand = normPart(brand);
    const ignoreBrand = !nBrand || nBrand === 'склад' || nBrand === 'без бренда';

    const pool = [];
    (state.spools || []).forEach(s => {
      if ((Number(s.price) || 0) > 0) pool.push({ mat: s.mat, finish: s.finish, brand: s.brand, price: Number(s.price), src: 'Склад' });
    });
    (state.transit || []).forEach(t => {
      if (!isNonFilamentKind(t.kind) && (Number(t.price) || 0) > 0) pool.push({ mat: t.mat, finish: t.finish, brand: t.brand, price: Number(t.price), src: 'В пути' });
    });
    (state.archive || []).forEach(a => {
      if ((Number(a.price) || 0) > 0) pool.push({ mat: a.mat, finish: a.finish, brand: a.brand, price: Number(a.price), src: 'Архив' });
    });
    (state.toBuy || []).forEach(b => {
      if (!isNonFilamentKind(b.kind) && (Number(b.price) || 0) > 0) pool.push({ mat: b.mat, finish: b.finish, brand: b.brand, price: Number(b.price), src: 'Корзина' });
    });

    if (!ignoreBrand) {
      const exact = pool.find(p => normPart(p.brand) === nBrand && normPart(p.mat) === nMat && normPart(p.finish || 'Базовый') === nFin);
      if (exact) return { price: exact.price, reason: `${exact.brand} · ${exact.mat} ${exact.finish}` };
      const byBrandMat = pool.find(p => normPart(p.brand) === nBrand && normPart(p.mat) === nMat);
      if (byBrandMat) return { price: byBrandMat.price, reason: `${byBrandMat.brand} · ${byBrandMat.mat}` };
    }
    const byMatFin = pool.find(p => normPart(p.mat) === nMat && normPart(p.finish || 'Базовый') === nFin);
    if (byMatFin) return { price: byMatFin.price, reason: `${byMatFin.mat} ${byMatFin.finish}` };
    const byMat = pool.find(p => normPart(p.mat) === nMat);
    if (byMat) return { price: byMat.price, reason: `${byMat.mat}` };
    return { price: 2200, reason: '' };
  }

  function matGroupOrder(mat) {
    const m = String(mat || '').toUpperCase();
    if (m === 'PLA') return 0;
    if (m === 'PETG') return 1;
    if (m === 'TPU') return 2;
    return 3;
  }

  function matGroupName(mat) {
    const m = String(mat || '').toUpperCase();
    if (m === 'PLA' || m === 'PETG' || m === 'TPU') return m;
    return 'Другие';
  }

  function sanitizeState(raw) {
    const base = clone(DEFAULT_STATE);
    if (!raw || typeof raw !== 'object') return base;

    // 1. Spools + strict ID deduplication
    const seenIds = new Set();
    const rawSpools = Array.isArray(raw.spools) ? raw.spools : base.spools;
    const spools = [];
    rawSpools.forEach((s, idx) => {
      if (!s || typeof s !== 'object') return;
      const net = Math.max(0, Number(s.net) || 0);
      const initial = Math.max(100, Number(s.initial) || 1000);
      let id = String(s.id || `F-${String(idx + 1).padStart(2, '0')}`).trim();
      if (!id || seenIds.has(id)) {
        id = nextSpoolIdFromList(spools);
      }
      seenIds.add(id);
      spools.push({
        id,
        mat: String(s.mat || 'PLA').trim(),
        finish: String(s.finish || 'Базовый').trim(),
        color: String(s.color || 'Без названия').trim(),
        hex: safeHex(s.hex, '#94a3b8'),
        brand: String(s.brand || 'Склад').trim(),
        initial,
        net,
        reserved: Math.max(0, Number(s.reserved) || 0),
        tare: Math.max(0, Number(s.tare) || 0),
        min: Math.max(0, Number(s.min) || 0),
        price: Math.max(0, Number(s.price) || 0),
        note: String(s.note || '').trim(),
        lastDried: String(s.lastDried || '').trim(),
        lastUsed: String(s.lastUsed || '').trim(),
        createdAt: String(s.createdAt || '').trim(),
        firstUsed: String(s.firstUsed || '').trim(),
        totalConsumed: Math.max(0, Number(s.totalConsumed) || Math.max(0, initial - net)),
        printCount: Math.max(0, Math.round(Number(s.printCount) || 0)),
        flow: String(s.flow || '').trim(),
        kFactor: String(s.kFactor || '').trim()
      });
    });

    // 1b. Hardware Stock + ID deduplication
    const seenHwIds = new Set();
    const rawHw = Array.isArray(raw.hardware) ? raw.hardware : base.hardware;
    const hardware = [];
    rawHw.forEach((h, idx) => {
      if (!h || typeof h !== 'object') return;
      let id = String(h.id || `H-${String(idx + 1).padStart(2, '0')}`).trim();
      if (!id || seenHwIds.has(id)) id = nextHwIdFromList(hardware);
      seenHwIds.add(id);
      hardware.push({
        id,
        name: String(h.name || 'Комплектующая').trim(),
        qty: Math.max(0, Math.round(Number(h.qty) || 0)),
        min: Math.max(0, Math.round(Number(h.min) || 0)),
        price: Math.max(0, Number(h.price) || 0),
        platform: String(h.platform || 'Pinduoduo').trim() || 'Pinduoduo',
        note: String(h.note || '').trim()
      });
    });

    const transit = Array.isArray(raw.transit) ? raw.transit.filter(t => t && typeof t === 'object').map((t, idx) => {
      const kind = normalizeItemKind(t.kind);
      const isNonFil = isNonFilamentKind(kind);
      const fallbackName = kind === 'part' ? 'Запчасть' : 'Фурнитура';
      const fallbackHex = kind === 'part' ? '#14b8a6' : (kind === 'hardware' ? '#8b5cf6' : '#38bdf8');
      return {
        id: String(t.id || `T-${Date.now()}-${idx}`),
        kind,
        hwId: kind === 'hardware' ? String(t.hwId || '').trim() : '',
        partId: kind === 'part' ? String(t.partId || '').trim() : '',
        compat: kind === 'part' ? String(t.compat || '').trim() : '',
        name: isNonFil ? String(t.name || t.color || fallbackName).trim() : '',
        date: String(t.date || todayIso()),
        mat: kind === 'part' ? 'PART' : (kind === 'hardware' ? 'HW' : String(t.mat || 'PETG')),
        finish: isNonFil ? '' : String(t.finish || 'Базовый'),
        color: isNonFil ? String(t.name || t.color || fallbackName).trim() : String(t.color || 'Без названия'),
        hex: safeHex(t.hex, fallbackHex),
        brand: String(t.brand || 'Pinduoduo'),
        qty: Math.max(1, Math.round(Number(t.qty) || 1)),
        gramsPerRoll: isNonFil ? 0 : Math.max(100, Number(t.gramsPerRoll) || 1000),
        price: Math.max(0, Number(t.price) || 0),
        platform: String(t.platform || 'Pinduoduo').trim() || 'Pinduoduo',
        track: String(t.track || '').trim(),
        eta: String(t.eta || ''),
        note: String(t.note || '')
      };
    }) : base.transit;

    const toBuy = Array.isArray(raw.toBuy) ? raw.toBuy.filter(b => b && typeof b === 'object').map((b, idx) => {
      const kind = normalizeItemKind(b.kind);
      const isNonFil = isNonFilamentKind(kind);
      const fallbackName = kind === 'part' ? 'Запчасть' : 'Фурнитура';
      const fallbackHex = kind === 'part' ? '#14b8a6' : (kind === 'hardware' ? '#8b5cf6' : '#94a3b8');
      return {
        id: String(b.id || `B-${Date.now()}-${idx}`),
        kind,
        hwId: kind === 'hardware' ? String(b.hwId || '').trim() : '',
        partId: kind === 'part' ? String(b.partId || '').trim() : '',
        compat: kind === 'part' ? String(b.compat || '').trim() : '',
        name: isNonFil ? String(b.name || b.color || fallbackName).trim() : '',
        priority: b.priority === 'high' ? 'high' : 'med',
        platform: String(b.platform || 'Pinduoduo').trim() || 'Pinduoduo',
        mat: kind === 'part' ? 'PART' : (kind === 'hardware' ? 'HW' : String(b.mat || 'PLA')),
        finish: isNonFil ? '' : String(b.finish || 'Базовый'),
        color: isNonFil ? String(b.name || b.color || fallbackName).trim() : String(b.color || 'Без названия'),
        hex: safeHex(b.hex, fallbackHex),
        brand: String(b.brand || 'Pinduoduo'),
        cnQuery: String(b.cnQuery || ''),
        qty: Math.max(1, Math.round(Number(b.qty) || 1)),
        price: Math.max(0, Number(b.price) || 0),
        note: String(b.note || '')
      };
    }) : base.toBuy;

    // 2. Calculator (fixed NaN bug on v1 -> v2/v3 migration!)
    const calc = {
      ...base.calc,
      ...(raw.calc && typeof raw.calc === 'object' ? raw.calc : {})
    };
    const rawScrap = Number(calc.scrapPct);
    calc.scrapPct = Number.isFinite(rawScrap) ? Math.max(0, Math.min(90, rawScrap)) : 5;
    calc.hours = Math.max(0, Number(calc.hours) || 0);
    calc.hourRate = Math.max(0, Number(calc.hourRate) || 0);
    calc.amortRate = Number.isFinite(Number(calc.amortRate)) ? Math.max(0, Number(calc.amortRate)) : 100;
    calc.qty = Math.max(1, Math.round(Number(calc.qty) || 1));
    calc.markup = Math.max(0, Number(calc.markup) || 0);
    calc.filaments = Array.isArray(calc.filaments) && calc.filaments.length
      ? calc.filaments.filter(f => f && typeof f === 'object').map(f => ({
          spoolId: String(f.spoolId || ''),
          grams: Math.max(0, Number(f.grams) || 0)
        }))
      : [{ spoolId: spools[0]?.id || '', grams: 100 }];
    if (!calc.filaments.length) calc.filaments = [{ spoolId: spools[0]?.id || '', grams: 100 }];
    calc.hardware = Array.isArray(calc.hardware)
      ? calc.hardware.filter(h => h && typeof h === 'object').map(h => ({
          hwId: String(h.hwId || '').trim(),
          name: String(h.name || ''),
          qty: Math.max(1, Number(h.qty) || 1),
          price: Math.max(0, Number(h.price) || 0)
        }))
      : [];

    // 3. Sanitize Presets
    const presets = Array.isArray(raw.presets)
      ? raw.presets.filter(p => p && typeof p === 'object' && String(p.name || '').trim()).map((p, idx) => {
          const pScrap = Number(p.scrapPct);
          return {
            id: String(p.id || `P-${Date.now()}-${idx}`),
            name: String(p.name).trim(),
            filaments: Array.isArray(p.filaments) && p.filaments.length
              ? p.filaments.filter(f => f && typeof f === 'object').map(f => ({
                  spoolId: String(f.spoolId || ''),
                  grams: Math.max(0, Number(f.grams) || 0)
                }))
              : [{ spoolId: spools[0]?.id || '', grams: 50 }],
            hardware: Array.isArray(p.hardware)
              ? p.hardware.filter(h => h && typeof h === 'object').map(h => ({
                  hwId: String(h.hwId || '').trim(),
                  name: String(h.name || ''),
                  qty: Math.max(1, Number(h.qty) || 1),
                  price: Math.max(0, Number(h.price) || 0)
                }))
              : [],
            hours: Math.max(0, Number(p.hours) || 0),
            hourRate: Number.isFinite(Number(p.hourRate)) ? Math.max(0, Number(p.hourRate)) : 100,
            amortRate: Number.isFinite(Number(p.amortRate)) ? Math.max(0, Number(p.amortRate)) : 100,
            scrapPct: Number.isFinite(pScrap) ? Math.max(0, Math.min(90, pScrap)) : 5,
            markup: Number.isFinite(Number(p.markup)) ? Math.max(0, Number(p.markup)) : 100
          };
        })
      : base.presets;

    // 4. Sanitize History
    const history = Array.isArray(raw.history)
      ? raw.history.filter(h => h && typeof h === 'object' && h.text).slice(0, MAX_HISTORY).map((h, idx) => ({
          id: h.id || (Date.now() + idx),
          at: String(h.at || ''),
          month: String(h.month || ''),
          type: String(h.type || 'info'),
          text: String(h.text),
          grams: Math.max(0, Number(h.grams) || 0),
          hwQty: Math.max(0, Number(h.hwQty) || 0),
          cost: Math.max(0, Number(h.cost) || 0),
          mat: String(h.mat || '')
        }))
      : [];

    // 5. Sanitize Archive (finished spools for brand/price/quality comparison)
    const archive = Array.isArray(raw.archive)
      ? raw.archive.filter(a => a && typeof a === 'object').map((a, idx) => {
          const initial = Math.max(100, Number(a.initial) || 1000);
          const price = Math.max(0, Number(a.price) || 0);
          const rating = Math.max(1, Math.min(5, Math.round(Number(a.rating) || 4)));
          return {
            id: String(a.id || `A-${Date.now()}-${idx}`),
            origId: String(a.origId || '').trim(),
            mat: String(a.mat || 'PLA').trim(),
            finish: String(a.finish || 'Базовый').trim(),
            color: String(a.color || 'Без названия').trim(),
            hex: safeHex(a.hex, '#94a3b8'),
            brand: String(a.brand || 'Склад').trim(),
            initial,
            price,
            costPerGram: Number((price / initial).toFixed(2)),
            flow: String(a.flow || '').trim(),
            kFactor: String(a.kFactor || '').trim(),
            note: String(a.note || '').trim(),
            rating,
            review: String(a.review || '').trim(),
            archivedAt: String(a.archivedAt || todayIso()).trim(),
            totalConsumed: (a.totalConsumed !== undefined && a.totalConsumed !== null && a.totalConsumed !== '' && Number.isFinite(Number(a.totalConsumed)))
              ? Math.max(0, Number(a.totalConsumed))
              : initial,
            printCount: Math.max(0, Math.round(Number(a.printCount) || 0)),
            daysUsed: Math.max(0, Math.round(Number(a.daysUsed) || 0)),
            avgPerDay: Math.max(0, Number(a.avgPerDay) || 0),
            avgPerPrint: Math.max(0, Math.round(Number(a.avgPerPrint) || 0)),
            firstUsed: String(a.firstUsed || '').trim(),
            lastUsed: String(a.lastUsed || '').trim()
          };
        })
      : [];

    // 6. Sanitize Permanent Daily Usage Ledger (usageByDay) + one-time backfill from history
    const sanitizeNumMap = obj => {
      const out = {};
      if (!obj || typeof obj !== 'object') return out;
      Object.keys(obj).forEach(k => {
        const val = Math.max(0, Number(obj[k]) || 0);
        if (val > 0) out[String(k)] = Number(val.toFixed(1));
      });
      return out;
    };

    const usageByDay = {};
    if (raw.usageByDay && typeof raw.usageByDay === 'object' && !Array.isArray(raw.usageByDay)) {
      Object.keys(raw.usageByDay).forEach(dayKey => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return;
        const d = raw.usageByDay[dayKey];
        if (!d || typeof d !== 'object') return;
        const g = Math.max(0, Math.round(Number(d.g) || 0));
        const c = Math.max(0, Math.round(Number(d.c) || 0));
        const hwC = Math.max(0, Math.round(Number(d.hwC) || 0));
        const hwQ = Math.max(0, Math.round(Number(d.hwQ) || 0));
        const partC = Math.max(0, Math.round(Number(d.partC) || 0));
        const partQ = Math.max(0, Math.round(Number(d.partQ) || 0));
        const inG = Math.max(0, Math.round(Number(d.inG) || 0));
        const inC = Math.max(0, Math.round(Number(d.inC) || 0));
        const inHwC = Math.max(0, Math.round(Number(d.inHwC) || 0));
        const inPartC = Math.max(0, Math.round(Number(d.inPartC) || 0));
        const m = sanitizeNumMap(d.m);
        const mc = sanitizeNumMap(d.mc);
        const inM = sanitizeNumMap(d.inM);
        const inMc = sanitizeNumMap(d.inMc);
        const items = {};
        if (d.items && typeof d.items === 'object') {
          Object.keys(d.items).forEach(ik => {
            const it = d.items[ik];
            if (!it || typeof it !== 'object') return;
            const ig = Math.max(0, Math.round(Number(it.g) || 0));
            if (ig <= 0) return;
            const mat = String(it.mat || 'PLA').trim();
            const finish = String(it.finish || 'Базовый').trim();
            const color = String(it.color || 'Без названия').trim();
            const ic = Math.max(0, Math.round(Number(it.c) || 0));
            const normIk = normKey(mat, finish, color);
            if (!items[normIk]) {
              items[normIk] = {
                mat,
                finish,
                color,
                hex: safeHex(it.hex, '#94a3b8'),
                g: ig,
                c: ic
              };
            } else {
              items[normIk].g = Math.round((Number(items[normIk].g) || 0) + ig);
              items[normIk].c = Math.round((Number(items[normIk].c) || 0) + ic);
            }
          });
        }
        if (g > 0 || c > 0 || hwC > 0 || hwQ > 0 || partC > 0 || partQ > 0 || inG > 0 || inC > 0 || inHwC > 0 || inPartC > 0) {
          usageByDay[dayKey] = { g, c, hwC, hwQ, partC, partQ, inG, inC, inHwC, inPartC, m, mc, inM, inMc, items };
        }
      });
    } else if (history.length) {
      // One-time backfill from existing history so v5.x users keep past weeks/months
      const spoolLookup = new Map();
      spools.forEach(s => spoolLookup.set(s.id, s));
      archive.forEach(a => { if (a.origId && !spoolLookup.has(a.origId)) spoolLookup.set(a.origId, a); });
      const ensureDay = dk => {
        if (!usageByDay[dk]) {
          usageByDay[dk] = { g: 0, c: 0, hwC: 0, hwQ: 0, inG: 0, inC: 0, inHwC: 0, m: {}, mc: {}, inM: {}, inMc: {}, items: {} };
        }
        return usageByDay[dk];
      };
      history.forEach(h => {
        const ym = /^\d{4}-\d{2}$/.test(h.month) ? h.month : currentMonthIso();
        const year = ym.slice(0, 4);
        let dk = `${ym}-01`;
        const atMatch = String(h.at || '').match(/^(\d{2}-\d{2})/);
        if (atMatch && /^\d{4}-\d{2}-\d{2}$/.test(`${year}-${atMatch[1]}`)) {
          dk = `${year}-${atMatch[1]}`;
        }
        if (h.type === 'deduct' || h.type === 'calc' || h.type === 'weigh' || (h.type === 'edit' && h.grams > 0)) {
          if (h.mat === 'Фурнитура' || h.hwQty > 0) {
            const d = ensureDay(dk);
            d.hwQ += Math.max(0, Math.round(Number(h.hwQty) || 0));
            d.hwC += Math.max(0, Math.round(Number(h.cost) || 0));
          } else if (h.grams > 0) {
            const d = ensureDay(dk);
            const gg = Math.max(0, Math.round(Number(h.grams) || 0));
            const cc = Math.max(0, Math.round(Number(h.cost) || 0));
            const mg = matGroupName(h.mat || 'PLA');
            d.g += gg;
            d.c += cc;
            d.m[mg] = Math.round((d.m[mg] || 0) + gg);
            d.mc[mg] = Math.round((d.mc[mg] || 0) + cc);
            const idMatch = String(h.text || '').match(/\b(F-\d+)\b/i);
            const sp = idMatch ? spoolLookup.get(idMatch[1].toUpperCase()) : null;
            if (sp) {
              const ik = normKey(sp.mat, sp.finish, sp.color);
              if (!d.items[ik]) {
                d.items[ik] = { mat: sp.mat, finish: sp.finish, color: sp.color, hex: safeHex(sp.hex), g: 0, c: 0 };
              }
              d.items[ik].g += gg;
              d.items[ik].c += cc;
            }
          }
        } else if (h.type === 'receive') {
          const rm = String(h.text || '').match(/^Принято\s+(\d+)\s+шт\.\s+(\S+)\s+(.+?)\s+\((\d+)\s+г\)/);
          if (rm) {
            const d = ensureDay(dk);
            const q = Number(rm[1]) || 1;
            const mat = rm[2];
            const col = rm[3];
            const gr = Number(rm[4]) || 1000;
            const totG = q * gr;
            const mg = matGroupName(mat);
            const matchSp = spools.find(s => s.mat === mat && normPart(s.color) === normPart(col));
            const estCost = matchSp ? Math.round(q * (Number(matchSp.price) || 0)) : 0;
            d.inG += totG;
            d.inC += estCost;
            d.inM[mg] = Math.round((d.inM[mg] || 0) + totG);
            d.inMc[mg] = Math.round((d.inMc[mg] || 0) + estCost);
          }
        }
      });
    }

    // 7. Sanitize Printer Spare Parts (state.parts) — isolated from product hardware
    const usedPartIds = new Set();
    const parts = Array.isArray(raw.parts) ? raw.parts.filter(p => p && typeof p === 'object').map((p, idx) => {
      let id = String(p.id || '').trim() || `P-${String(idx + 1).padStart(2, '0')}`;
      while (usedPartIds.has(id)) {
        id = nextPartIdFromList(Array.from(usedPartIds).map(x => ({ id: x })));
      }
      usedPartIds.add(id);
      return {
        id,
        name: String(p.name || 'Запчасть').trim(),
        compat: String(p.compat || 'Все Bambu').trim(),
        qty: Math.max(0, Math.round(Number(p.qty) || 0)),
        min: Math.max(0, Math.round(Number(p.min) || 0)),
        price: Math.max(0, Number(p.price) || 0),
        platform: String(p.platform || 'Pinduoduo').trim() || 'Pinduoduo',
        note: String(p.note || '').trim()
      };
    }) : [];

    // 8. Sanitize Bambu Lab Printer Fleet & Maintenance Schedule (state.printers)
    const usedPrIds = new Set();
    const printers = Array.isArray(raw.printers) ? raw.printers.filter(pr => pr && typeof pr === 'object').map((pr, idx) => {
      let id = String(pr.id || '').trim() || `PR-${String(idx + 1).padStart(2, '0')}`;
      while (usedPrIds.has(id)) {
        id = nextPrinterIdFromList(Array.from(usedPrIds).map(x => ({ id: x })));
      }
      usedPrIds.add(id);
      const status = (pr.status === 'maintenance' || pr.status === 'idle') ? pr.status : 'active';
      const prHours = Math.max(0, Math.round(Number(pr.hours) || 0));
      const tasks = Array.isArray(pr.tasks) ? pr.tasks.filter(tk => tk && typeof tk === 'object').map((tk, tIdx) => ({
        id: String(tk.id || `MT-${idx}-${tIdx}`),
        title: String(tk.title || 'Обслуживание').trim(),
        intervalDays: Math.max(1, Math.min(365, Math.round(Number(tk.intervalDays) || 30))),
        intervalHours: Math.max(0, Math.min(10000, Math.round(Number(tk.intervalHours) || 0))),
        lastDone: String(tk.lastDone || '').trim(),
        lastDoneHours: (tk.lastDoneHours !== undefined && tk.lastDoneHours !== null && tk.lastDoneHours !== '' && Number.isFinite(Number(tk.lastDoneHours)))
          ? Math.max(0, Math.round(Number(tk.lastDoneHours)))
          : prHours,
        partId: String(tk.partId || '').trim(),
        note: String(tk.note || '').trim()
      })) : [];
      return {
        id,
        name: String(pr.name || `Bambu Lab #${idx + 1}`).trim(),
        model: String(pr.model || 'A1').trim(),
        nozzle: String(pr.nozzle || '0.4 мм').trim(),
        hours: Math.max(0, Math.round(Number(pr.hours) || 0)),
        status,
        note: String(pr.note || '').trim(),
        tasks
      };
    }) : [];

    // 9. Sanitize Maintenance & Repair History (state.maintenanceLogs)
    const maintenanceLogs = Array.isArray(raw.maintenanceLogs)
      ? raw.maintenanceLogs.filter(m => m && typeof m === 'object' && m.taskTitle).slice(0, 300).map((m, idx) => ({
          id: String(m.id || `ML-${Date.now()}-${idx}`),
          date: String(m.date || todayIso()).trim(),
          printerId: String(m.printerId || '').trim(),
          printerName: String(m.printerName || 'Принтер').trim(),
          taskTitle: String(m.taskTitle || 'Обслуживание').trim(),
          partId: String(m.partId || '').trim(),
          partName: String(m.partName || '').trim(),
          partQty: Math.max(0, Math.round(Number(m.partQty) || 0)),
          cost: Math.max(0, Math.round(Number(m.cost) || 0)),
          hoursAtService: Math.max(0, Math.round(Number(m.hoursAtService) || 0)),
          note: String(m.note || '').trim()
        }))
      : [];

    return {
      version: 7,
      updatedAt: Math.max(0, Number(raw.updatedAt) || 0),
      spools,
      hardware,
      transit,
      toBuy,
      calc,
      presets,
      history,
      archive,
      dismissedDeficits: Array.isArray(raw.dismissedDeficits)
        ? Array.from(new Set(raw.dismissedDeficits.map(x => {
            const k = String(x || '').trim();
            if (!k) return '';
            if (k.startsWith('hw:') || k.startsWith('part:')) return k;
            if (k.startsWith('fc:')) {
              const segs = k.slice(3).split('|');
              return segs.length === 3 ? 'fc:' + normKey(segs[0], segs[1], segs[2]) : k;
            }
            const segs = k.split('|');
            return segs.length === 3 ? normKey(segs[0], segs[1], segs[2]) : k;
          }).filter(Boolean)))
        : [],
      usageByDay,
      parts,
      printers,
      maintenanceLogs
    };
  }

  function loadState() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2) return sanitizeState(JSON.parse(rawV2));
      const rawV1 = localStorage.getItem(LEGACY_KEY);
      if (rawV1) return sanitizeState(JSON.parse(rawV1));
    } catch (e) {}
    return clone(DEFAULT_STATE);
  }

  function loadCloudCfg() {
    const defUrl = String(DEFAULT_SCRIPT_URL || '').trim();
    try {
      const raw = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}');
      let scriptUrl = String(raw.scriptUrl || defUrl || '').trim();
      let appliedDefaultUrl = String(raw.appliedDefaultUrl || '').trim();
      let migrated = false;
      if (defUrl && appliedDefaultUrl !== defUrl) {
        scriptUrl = defUrl;
        appliedDefaultUrl = defUrl;
        migrated = true;
      }
      const cfg = {
        scriptUrl,
        appliedDefaultUrl,
        sessionToken: String(raw.sessionToken || '').trim(),
        user: String(raw.user || '').trim(),
        autoSync: raw.autoSync !== false,
        lastSyncText: String(raw.lastSyncText || ''),
        lastSyncedUpdatedAt: Math.max(0, Number(raw.lastSyncedUpdatedAt) || 0)
      };
      if (migrated) {
        try { localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
      }
      return cfg;
    } catch (e) {
      return {
        scriptUrl: defUrl,
        appliedDefaultUrl: defUrl,
        sessionToken: '',
        user: '',
        autoSync: true,
        lastSyncText: '',
        lastSyncedUpdatedAt: 0
      };
    }
  }

  function getScriptUrl() {
    return String(cloudCfg.scriptUrl || DEFAULT_SCRIPT_URL || '').trim();
  }

  function isValidScriptUrl(url) {
    return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec(\?.*)?$/.test(String(url || '').trim());
  }

  async function callSheetsApi(payload, { keepalive = false, timeoutMs = 10000 } = {}) {
    const url = getScriptUrl();
    if (!url) throw new Error('NO_SCRIPT_URL');
    const bodyStr = JSON.stringify(payload);
    const opts = {
      method: 'POST',
      redirect: 'follow',
      cache: 'no-store',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: bodyStr
    };
    let ctrl = null;
    let timer = null;
    if (keepalive && bodyStr.length < 60000) {
      opts.keepalive = true;
    } else if (typeof AbortController !== 'undefined' && timeoutMs > 0) {
      ctrl = new AbortController();
      opts.signal = ctrl.signal;
      timer = setTimeout(() => ctrl.abort(), timeoutMs);
    }
    try {
      const res = await fetch(url, opts);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error('INVALID_JSON');
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function setLastSyncedTs(ts) {
    lastSyncedUpdatedAt = Math.max(0, Number(ts) || 0);
    cloudCfg.lastSyncedUpdatedAt = lastSyncedUpdatedAt;
    saveCloudCfg();
  }

  function saveCloudCfg() {
    try {
      localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cloudCfg));
    } catch (e) {}
  }

  const VALID_OV_SORTS = new Set(['default', 'net-asc', 'net-desc', 'alpha', 'stale']);
  function loadUiPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(UI_PREFS_KEY) || '{}');
      const ovSort = raw.overviewSort === 'deficit' ? 'net-asc' : raw.overviewSort;
      return {
        overviewMode: raw.overviewMode === 'table' ? 'table' : 'grid',
        overviewSort: VALID_OV_SORTS.has(ovSort) ? ovSort : 'default',
        stockSortFil: String(raw.stockSortFil || 'default'),
        stockSortHw: String(raw.stockSortHw || 'default'),
        stockSortArch: String(raw.stockSortArch || 'date-desc'),
        transitSort: String(raw.transitSort || 'eta-asc'),
        transitMode: raw.transitMode === 'list' ? 'list' : 'grid',
        partsSort: String(raw.partsSort || 'default'),
        deliveryLeadDays: Number(raw.deliveryLeadDays) === 30 ? 30 : 21,
        statsPeriodMode: raw.statsPeriodMode === 'month' ? 'month' : 'week'
      };
    } catch (e) {
      return {
        overviewMode: 'grid',
        overviewSort: 'default',
        stockSortFil: 'default',
        stockSortHw: 'default',
        stockSortArch: 'date-desc',
        transitSort: 'eta-asc',
        transitMode: 'grid',
        partsSort: 'default',
        deliveryLeadDays: 21,
        statsPeriodMode: 'week'
      };
    }
  }

  function saveUiPrefs() {
    try {
      localStorage.setItem(UI_PREFS_KEY, JSON.stringify(uiPrefs));
    } catch (e) {}
  }

  // --- App State ---
  let state = loadState();
  let cloudCfg = loadCloudCfg();
  let uiPrefs = loadUiPrefs();
  let currentUser = '';
  let activeTab = 'overview';
  let ovFilterMat = 'ALL';
  let ovFilterLow = false;
  let syncStatus = 'idle'; // idle | syncing | synced | error | offline
  let isSyncing = false;
  let isPulling = false;
  let lastSyncedUpdatedAt = Number(cloudCfg.lastSyncedUpdatedAt) || 0;
  let isDirty = (Number(state.updatedAt) || 0) > lastSyncedUpdatedAt;
  let pendingSync = false;
  let syncDebounceTimer = null;
  let stockMode = 'filament'; // filament | hardware
  let stockFilterMat = 'ALL';
  let hwFilterLow = false;
  let archFilterMat = 'ALL';
  let transitFilterMat = 'ALL';
  let transitFilterWave = 'ALL';
  let transitSearch = '';
  let fleetMode = 'printers'; // printers | parts
  let fleetFilterDueOnly = false;
  let partsSearch = '';
  let partsFilterLow = false;
  let ovTransitExpanded = false;
  let analyticsCacheSig = '';
  let analyticsCacheVal = null;
  let statsMatFilter = 'ALL';
  let statsSelectedPeriodKey = '';
  let stockFilterMin300 = false;
  let stockFilterLow = false;
  let stockFilterStale = false;
  let stockSearchQuery = '';
  let buyFilterPlatform = 'ALL';
  let activePresetId = '';

  let undoSnapshot = null;
  let toastTimer = null;

  function saveState(options = {}) {
    const { skipCloud = false, touchTimestamp = true } = options;
    if (touchTimestamp) {
      state.updatedAt = Date.now();
      isDirty = true;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('Ошибка: память браузера переполнена, сделайте JSON-бэкап!');
    }
    if (!skipCloud && cloudCfg.autoSync && currentUser && navigator.onLine !== false) {
      scheduleCloudPush();
    }
  }

  function scheduleCloudPush() {
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
      syncDebounceTimer = null;
      pushToCloud({ silent: true, force: false });
    }, 500);
  }

  function canonicalStateJson(st) {
    if (!st || typeof st !== 'object') return '';
    const copy = sanitizeState(st);
    copy.updatedAt = 0;
    return JSON.stringify(copy);
  }

  function flushPendingPushKeepalive() {
    if (!syncDebounceTimer || !currentUser || !cloudCfg.autoSync || !cloudCfg.sessionToken || !getScriptUrl() || navigator.onLine === false) return;
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
    try {
      callSheetsApi({
        action: 'push',
        token: cloudCfg.sessionToken,
        state,
        baseUpdatedAt: lastSyncedUpdatedAt,
        force: false
      }, { keepalive: true })
        .then(data => {
          if (data && data.ok && data.updatedAt) {
            state.updatedAt = Number(data.updatedAt) || state.updatedAt;
            setLastSyncedTs(state.updatedAt);
            isDirty = false;
            saveState({ skipCloud: true, touchTimestamp: false });
          }
        })
        .catch(() => {});
    } catch (e) {}
  }

  function syncAuthUrlUi(forceShow = false) {
    const url = getScriptUrl();
    const wrap = document.getElementById('authScriptWrap');
    const savedRow = document.getElementById('authScriptSavedRow');
    const inp = document.getElementById('authScriptUrl');
    if (inp) inp.value = url;
    const hasUrl = isValidScriptUrl(url);
    if (wrap) wrap.classList.toggle('hidden', hasUrl && !forceShow);
    if (savedRow) savedRow.classList.toggle('hidden', !hasUrl || forceShow);
  }

  function showAuthGate(message = '', { showUrlField = false } = {}) {
    currentUser = '';
    closeModal();
    document.getElementById('appShell').classList.add('hidden');
    document.getElementById('authGate').classList.remove('hidden');
    document.getElementById('authChecking').classList.add('hidden');
    document.getElementById('authForm').classList.remove('hidden');
    syncAuthUrlUi(showUrlField);
    const errEl = document.getElementById('authError');
    if (message) {
      errEl.textContent = message;
      errEl.classList.remove('hidden');
    } else {
      errEl.classList.add('hidden');
    }
  }

  async function enterApp(user) {
    currentUser = user;
    const chk = document.getElementById('authChecking');
    chk.textContent = 'Загрузка данных из Google Таблицы...';
    chk.classList.remove('hidden');
    document.getElementById('authForm').classList.add('hidden');
    if (cloudCfg.autoSync && navigator.onLine !== false && getScriptUrl()) {
      await pullFromCloud(true, { skipRender: true });
    }
    if (!currentUser) return;
    document.getElementById('authGate').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    renderActiveView();
  }

  async function checkSession() {
    const url = getScriptUrl();
    if (!isValidScriptUrl(url)) {
      showAuthGate('', { showUrlField: true });
      return;
    }
    if (!cloudCfg.sessionToken) {
      showAuthGate('');
      return;
    }
    if (navigator.onLine === false) {
      enterApp(cloudCfg.user || 'Altinbek');
      return;
    }
    try {
      const data = await callSheetsApi({ action: 'check', token: cloudCfg.sessionToken });
      if (data && data.authenticated) {
        cloudCfg.user = data.user || cloudCfg.user || 'Altinbek';
        saveCloudCfg();
        enterApp(cloudCfg.user);
        return;
      }
      cloudCfg.sessionToken = '';
      saveCloudCfg();
      showAuthGate('');
    } catch (err) {
      if (cloudCfg.user) {
        enterApp(cloudCfg.user);
        showToast('Нет связи с Google Таблицей — открыт локальный кэш');
        return;
      }
      showAuthGate('Не удалось подключиться к Google Apps Script. Проверьте URL и доступ веб-приложения.');
    }
  }

  async function pullFromCloud(silent = false, { skipRender = false } = {}) {
    if (!currentUser || !cloudCfg.sessionToken || !getScriptUrl()) return false;
    if (silent && (isSyncing || isPulling || syncDebounceTimer)) return false;
    if (navigator.onLine === false) {
      syncStatus = 'offline';
      updateOnlineStatus();
      if (!silent) showToast('Нет подключения к интернету');
      return false;
    }
    isPulling = true;
    syncStatus = 'syncing';
    updateOnlineStatus();
    try {
      const data = await callSheetsApi({ action: 'pull', token: cloudCfg.sessionToken });
      if (data && data.unauthorized) {
        cloudCfg.sessionToken = '';
        saveCloudCfg();
        showAuthGate('Сессия истекла — войдите снова');
        return false;
      }
      if (!data || !data.ok) throw new Error((data && data.error) || 'Invalid response');
      if (data.empty || !data.state) {
        setLastSyncedTs(0);
        syncStatus = 'synced';
        updateOnlineStatus();
        if (silent && state.spools.length) {
          pushToCloud({ silent: true, force: true });
        } else if (!silent) {
          showToast('В Google Таблице ещё пусто — нажмите «В Таблицу» для первой загрузки');
        }
        return true;
      }
      const remoteTs = Number(data.updatedAt) || 0;
      if (silent && remoteTs === lastSyncedUpdatedAt && !isDirty) {
        syncStatus = 'synced';
        updateOnlineStatus();
        return true;
      }
      if (silent && isDirty && remoteTs > lastSyncedUpdatedAt) {
        if (canonicalStateJson(state) === canonicalStateJson(data.state)) {
          state.updatedAt = remoteTs;
          setLastSyncedTs(remoteTs);
          isDirty = false;
          saveState({ skipCloud: true, touchTimestamp: false });
          syncStatus = 'synced';
          updateOnlineStatus();
          return true;
        }
        syncStatus = 'error';
        updateOnlineStatus();
        openCloudConflictModal({ serverUpdatedAt: remoteTs, serverState: data.state });
        return false;
      }
      if (!silent || remoteTs > lastSyncedUpdatedAt || !isDirty) {
        state = sanitizeState(data.state);
        analyticsCacheSig = '';
        state.updatedAt = remoteTs || Date.now();
        setLastSyncedTs(state.updatedAt);
        isDirty = false;
        saveState({ skipCloud: true, touchTimestamp: false });
        if (!skipRender) renderActiveView();
      } else if (isDirty) {
        pushToCloud({ silent: true, force: false });
      }
      cloudCfg.lastSyncText = new Date().toTimeString().slice(0, 5);
      saveCloudCfg();
      syncStatus = 'synced';
      updateOnlineStatus();
      if (!silent) showToast('Данные загружены из Google Таблицы');
      return true;
    } catch (err) {
      syncStatus = 'error';
      updateOnlineStatus();
      if (!silent) showToast('Google Таблица недоступна');
      return false;
    } finally {
      isPulling = false;
    }
  }

  async function pushToCloud({ silent = false, force = false } = {}) {
    if (!currentUser || !cloudCfg.sessionToken || !getScriptUrl()) return false;
    if (navigator.onLine === false) {
      syncStatus = 'offline';
      updateOnlineStatus();
      if (!silent) showToast('Нет подключения к интернету');
      return false;
    }
    if (isSyncing) {
      pendingSync = true;
      return false;
    }
    isSyncing = true;
    pendingSync = false;
    syncStatus = 'syncing';
    updateOnlineStatus();
    try {
      const data = await callSheetsApi({
        action: 'push',
        token: cloudCfg.sessionToken,
        state,
        baseUpdatedAt: lastSyncedUpdatedAt,
        force
      });
      if (data && data.unauthorized) {
        cloudCfg.sessionToken = '';
        saveCloudCfg();
        showAuthGate('Сессия истекла — войдите снова');
        return false;
      }
      if (data && data.conflict) {
        if (data.serverState && canonicalStateJson(state) === canonicalStateJson(data.serverState)) {
          state.updatedAt = Number(data.serverUpdatedAt) || Date.now();
          setLastSyncedTs(state.updatedAt);
          isDirty = false;
          saveState({ skipCloud: true, touchTimestamp: false });
          syncStatus = 'synced';
          updateOnlineStatus();
          if (!silent) showToast('Данные уже актуальны в Google Таблице');
          return true;
        }
        syncStatus = 'error';
        updateOnlineStatus();
        openCloudConflictModal(data);
        return false;
      }
      if (!data || !data.ok) throw new Error((data && data.error) || 'Push failed');
      state.updatedAt = Number(data.updatedAt) || Date.now();
      setLastSyncedTs(state.updatedAt);
      isDirty = false;
      saveState({ skipCloud: true, touchTimestamp: false });
      cloudCfg.lastSyncText = new Date().toTimeString().slice(0, 5);
      saveCloudCfg();
      syncStatus = 'synced';
      updateOnlineStatus();
      if (data.mirrorSynced === false) {
        showToast('База сохранена, но зеркальные листы Таблицы не обновились');
      } else if (!silent) {
        showToast('Сохранено в Google Таблицу');
      }
      return true;
    } catch (err) {
      syncStatus = 'error';
      updateOnlineStatus();
      if (!silent) showToast('Ошибка синхронизации с Google Таблицей');
      return false;
    } finally {
      isSyncing = false;
      if (pendingSync) {
        pendingSync = false;
        scheduleCloudPush();
      }
    }
  }

  function openCloudConflictModal(conflictData) {
    const serverTime = conflictData.serverUpdatedAt
      ? new Date(conflictData.serverUpdatedAt).toLocaleString('ru-RU')
      : 'недавно';
    openModal({
      title: 'Конфликт синхронизации',
      lockBackdrop: true,
      bodyHtml: `
        <p class="text-sm" style="margin:0;">
          В облаке обнаружены более свежие изменения с другого устройства (<strong>${esc(serverTime)}</strong>).
          Выберите, какую версию оставить:
        </p>
      `,
      footHtml: `
        <button id="confOverwriteBtn" type="button" class="btn btn-rose-soft">Оставить мои</button>
        <button id="confPullBtn" type="button" class="btn btn-brand flex-1">Загрузить из облака</button>
      `
    });
    document.getElementById('confPullBtn').addEventListener('click', () => {
      closeModal();
      if (conflictData.serverState) {
        pushUndoSnapshot();
        state = sanitizeState(conflictData.serverState);
        analyticsCacheSig = '';
        state.updatedAt = Number(conflictData.serverUpdatedAt) || Date.now();
        setLastSyncedTs(state.updatedAt);
        isDirty = false;
        saveState({ skipCloud: true, touchTimestamp: false });
        syncStatus = 'synced';
        renderActiveView();
        showToast('Загружена свежая версия из облака', true);
      } else {
        pullFromCloud(false);
      }
    });
    document.getElementById('confOverwriteBtn').addEventListener('click', () => {
      closeModal();
      pushToCloud({ silent: false, force: true });
    });
  }

  function pushUndoSnapshot() {
    undoSnapshot = clone(state);
  }

  function ensureUsageDay(dateIso = null) {
    const dk = (dateIso && /^\d{4}-\d{2}-\d{2}$/.test(dateIso)) ? dateIso : todayIso();
    if (!state.usageByDay || typeof state.usageByDay !== 'object') state.usageByDay = {};
    if (!state.usageByDay[dk]) {
      state.usageByDay[dk] = { g: 0, c: 0, hwC: 0, hwQ: 0, partC: 0, partQ: 0, inG: 0, inC: 0, inHwC: 0, inPartC: 0, m: {}, mc: {}, inM: {}, inMc: {}, items: {} };
    }
    return state.usageByDay[dk];
  }

  function cleanupUsageDay(dk) {
    if (!state.usageByDay || !state.usageByDay[dk]) return;
    const d = state.usageByDay[dk];
    if ((d.g || 0) <= 0 && (d.c || 0) <= 0 && (d.hwC || 0) <= 0 && (d.hwQ || 0) <= 0 && (d.partC || 0) <= 0 && (d.partQ || 0) <= 0 && (d.inG || 0) <= 0 && (d.inC || 0) <= 0 && (d.inHwC || 0) <= 0 && (d.inPartC || 0) <= 0) {
      delete state.usageByDay[dk];
    }
  }

  /**
   * Records filament consumption (gramsDelta > 0) or same-day typo correction (gramsDelta < 0).
   * Returns actual reverted grams when gramsDelta < 0.
   */
  function recordDailyFilamentUsage(spool, gramsDelta, { costOverride = null, dateIso = null } = {}) {
    if (!spool) return 0;
    const delta = Math.round(Number(gramsDelta) || 0);
    if (delta === 0) return 0;
    const dk = (dateIso && /^\d{4}-\d{2}-\d{2}$/.test(dateIso)) ? dateIso : todayIso();
    const matGrp = matGroupName(spool.mat);
    const key = normKey(spool.mat, spool.finish, spool.color);
    const cpg = spoolCostPerGram(spool);

    if (delta > 0) {
      const d = ensureUsageDay(dk);
      const cost = Math.max(0, Math.round(costOverride !== null ? costOverride : delta * cpg));
      d.g = Math.round((d.g || 0) + delta);
      d.c = Math.round((d.c || 0) + cost);
      d.m[matGrp] = Math.round((d.m[matGrp] || 0) + delta);
      d.mc[matGrp] = Math.round((d.mc[matGrp] || 0) + cost);
      if (!d.items[key]) {
        d.items[key] = {
          mat: spool.mat,
          finish: spool.finish,
          color: spool.color,
          hex: safeHex(spool.hex),
          g: 0,
          c: 0
        };
      }
      d.items[key].g = Math.round((d.items[key].g || 0) + delta);
      d.items[key].c = Math.round((d.items[key].c || 0) + cost);
      return delta;
    }

    // Same-day typo correction: only revert up to what was logged TODAY for this item
    const d = state.usageByDay && state.usageByDay[dk];
    if (!d || !d.items || !d.items[key] || (d.items[key].g || 0) <= 0) return 0;
    const revertG = Math.min(d.items[key].g, Math.abs(delta));
    if (revertG <= 0) return 0;
    const revertC = Math.min(d.items[key].c || Math.round(revertG * cpg), Math.round(revertG * cpg));
    d.items[key].g = Math.max(0, Math.round(d.items[key].g - revertG));
    d.items[key].c = Math.max(0, Math.round((d.items[key].c || 0) - revertC));
    if (d.items[key].g <= 0) delete d.items[key];
    d.g = Math.max(0, Math.round((d.g || 0) - revertG));
    d.c = Math.max(0, Math.round((d.c || 0) - revertC));
    d.m[matGrp] = Math.max(0, Math.round((d.m[matGrp] || 0) - revertG));
    if (d.m[matGrp] <= 0) delete d.m[matGrp];
    d.mc[matGrp] = Math.max(0, Math.round((d.mc[matGrp] || 0) - revertC));
    if (d.mc[matGrp] <= 0) delete d.mc[matGrp];
    cleanupUsageDay(dk);
    return revertG;
  }

  function recordDailyHardwareUsage(hwQty, cost, dateIso = null) {
    const q = Math.max(0, Math.round(Number(hwQty) || 0));
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (q <= 0 && c <= 0) return;
    const d = ensureUsageDay(dateIso);
    d.hwQ = Math.round((d.hwQ || 0) + q);
    d.hwC = Math.round((d.hwC || 0) + c);
  }

  function recordDailyFilamentRestock(mat, grams, cost, dateIso = null) {
    const g = Math.max(0, Math.round(Number(grams) || 0));
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (g <= 0 && c <= 0) return;
    const d = ensureUsageDay(dateIso);
    const matGrp = matGroupName(mat);
    d.inG = Math.round((d.inG || 0) + g);
    d.inC = Math.round((d.inC || 0) + c);
    d.inM[matGrp] = Math.round((d.inM[matGrp] || 0) + g);
    d.inMc[matGrp] = Math.round((d.inMc[matGrp] || 0) + c);
  }

  function recordDailyHardwareRestock(cost, dateIso = null) {
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (c <= 0) return;
    const d = ensureUsageDay(dateIso);
    d.inHwC = Math.round((d.inHwC || 0) + c);
  }

  function recordDailyPartUsage(partQty, cost, dateIso = null) {
    const q = Math.max(0, Math.round(Number(partQty) || 0));
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (q <= 0 && c <= 0) return;
    const d = ensureUsageDay(dateIso);
    d.partQ = Math.round((d.partQ || 0) + q);
    d.partC = Math.round((d.partC || 0) + c);
  }

  function recordDailyPartRestock(cost, dateIso = null) {
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (c <= 0) return;
    const d = ensureUsageDay(dateIso);
    d.inPartC = Math.round((d.inPartC || 0) + c);
  }

  function logAction(type, text, meta = {}) {
    state.history.unshift({
      id: Date.now() + Math.random(),
      at: nowTime(),
      month: currentMonthIso(),
      type,
      text,
      grams: Math.max(0, Number(meta.grams) || 0),
      hwQty: Math.max(0, Number(meta.hwQty) || 0),
      cost: Math.max(0, Number(meta.cost) || 0),
      mat: String(meta.mat || '')
    });
    if (state.history.length > MAX_HISTORY) state.history.length = MAX_HISTORY;
  }

  function updateOnlineStatus() {
    const sub = document.getElementById('statusSubtitle');
    if (!sub) return;
    sub.classList.remove('status-offline', 'status-synced');
    if (navigator.onLine === false) {
      sub.textContent = 'Оффлайн · Локальный кэш';
      sub.classList.add('status-offline');
      return;
    }
    if (syncStatus === 'syncing') {
      sub.textContent = 'Облако · Синхронизация...';
    } else if (syncStatus === 'error') {
      sub.textContent = 'Облако · Ошибка синхр.';
      sub.classList.add('status-offline');
    } else {
      sub.textContent = cloudCfg.lastSyncText ? `Sheets · ${cloudCfg.lastSyncText}` : 'Google Таблицы · Готово';
      sub.classList.add('status-synced');
    }
  }

  function showToast(msg, withUndo = false) {
    const toast = document.getElementById('toast');
    const txt = document.getElementById('toastText');
    const undoBtn = document.getElementById('toastUndoBtn');
    txt.textContent = msg;
    undoBtn.classList.toggle('hidden', !withUndo || !undoSnapshot);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, withUndo ? 6000 : 2600);
  }

  function copyText(text, label = 'Скопировано') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(label); } catch (e) { showToast('Не удалось скопировать'); }
    document.body.removeChild(ta);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Файл ${filename} сохранён`);
  }

  // --- Core Inventory Logic (Group-Aware + Reserve-Aware + ё/е & Cyrillic/Latin Homoglyph Normalized) ---
  function normPart(v) {
    return String(v || '')
      .trim()
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[авсенкмортух]/g, ch => CYR_LAT_TWINS[ch] || ch)
      .replace(/\s+/g, ' ');
  }

  function normKey(mat, finish, color) {
    return `${normPart(mat)}|${normPart(finish)}|${normPart(color)}`;
  }

  function spoolAvail(s) {
    return (Number(s.net) || 0) - (Number(s.reserved) || 0);
  }

  function isStaleSpool(s) {
    if ((Number(s.net) || 0) <= 0 || !s.lastUsed) return false;
    const d = daysSince(s.lastUsed);
    return d !== null && d >= 60;
  }

  function spoolCostPerGram(s) {
    return (Number(s.price) || 0) / Math.max(100, Number(s.initial) || 1000);
  }

  function calcWeightedUnitPrice(oldQty, oldPrice, addQty, newPrice) {
    const oq = Math.max(0, Number(oldQty) || 0);
    const op = Math.max(0, Number(oldPrice) || 0);
    const aq = Math.max(0, Number(addQty) || 0);
    const np = Math.max(0, Number(newPrice) || 0);
    const totalQty = oq + aq;
    if (totalQty <= 0) return np || op;
    if (oq <= 0 || op <= 0) return np || op;
    if (np <= 0) return op;
    return Math.round(((oq * op) + (aq * np)) / totalQty);
  }


  function buildInventoryStats() {
    const groupNet = new Map();
    const groupRes = new Map();
    const groupAvail = new Map();
    const groupMin = new Map();
    const groupTransit = new Map();

    state.spools.forEach(s => {
      const k = normKey(s.mat, s.finish, s.color);
      const net = Number(s.net) || 0;
      const res = Number(s.reserved) || 0;
      groupNet.set(k, (groupNet.get(k) || 0) + net);
      groupRes.set(k, (groupRes.get(k) || 0) + res);
      groupMin.set(k, Math.max(groupMin.get(k) || 0, Number(s.min) || 0));
    });

    groupNet.forEach((net, k) => {
      groupAvail.set(k, net - (groupRes.get(k) || 0));
    });

    state.transit.forEach(t => {
      if (isNonFilamentKind(t.kind)) return;
      const k = normKey(t.mat, t.finish, t.color);
      const g = (Number(t.qty) || 1) * (Number(t.gramsPerRoll) || 1000);
      groupTransit.set(k, (groupTransit.get(k) || 0) + g);
    });

    return { groupNet, groupRes, groupAvail, groupMin, groupTransit };
  }

  function getSpoolStatus(spool, stats) {
    const st = stats || buildInventoryStats();
    const k = normKey(spool.mat, spool.finish, spool.color);
    const totalAvail = st.groupAvail.has(k) ? st.groupAvail.get(k) : spoolAvail(spool);
    const totalTransit = st.groupTransit.get(k) || 0;
    const targetMin = st.groupMin.get(k) || spool.min;

    if (totalAvail < targetMin) {
      if (totalAvail + totalTransit >= targetMin) {
        return { code: 'transit', label: `Едет +${(totalTransit / 1000).toFixed(1)} кг`, dot: 'dot-transit', badge: 'badge-transit' };
      }
      return { code: 'low', label: 'Докупить', dot: 'dot-low', badge: 'badge-low' };
    }
    if (totalTransit > 0) {
      return { code: 'ok_transit', label: 'В норме · Едет', dot: 'dot-transit', badge: 'badge-ok' };
    }
    if (spoolAvail(spool) < spool.min && totalAvail >= targetMin) {
      return { code: 'ok_backup', label: 'Есть запас', dot: 'dot-ok', badge: 'badge-ok' };
    }
    return { code: 'ok', label: 'В норме', dot: 'dot-ok', badge: 'badge-ok' };
  }

  function getDeficitGroups() {
    const stats = buildInventoryStats();
    const seen = new Set();
    const groups = [];
    state.spools.forEach(s => {
      const k = normKey(s.mat, s.finish, s.color);
      if (seen.has(k)) return;
      seen.add(k);
      const totalNet = stats.groupNet.get(k) || 0;
      const totalRes = stats.groupRes.get(k) || 0;
      const totalAvail = totalNet - totalRes;
      const totalTransit = stats.groupTransit.get(k) || 0;
      const minNeed = stats.groupMin.get(k) || s.min;
      if (totalAvail < minNeed && (totalAvail + totalTransit) < minNeed) {
        groups.push({ key: k, rep: s, totalNet, totalRes, totalAvail, minNeed });
      }
    });
    return groups;
  }

  function getHwInTransitQty(hw) {
    const nameKey = normPart(hw.name);
    return state.transit
      .filter(t => t.kind === 'hardware' && ((t.hwId && t.hwId === hw.id) || (!t.hwId && normPart(t.name) === nameKey)))
      .reduce((sum, t) => sum + (Number(t.qty) || 0), 0);
  }

  function getHwStatus(hw) {
    const inTransit = getHwInTransitQty(hw);
    if (hw.qty < hw.min) {
      if (hw.qty + inTransit >= hw.min) {
        return { code: 'transit', label: `Едет +${inTransit} шт.`, dot: 'dot-transit', badge: 'badge-transit' };
      }
      return { code: 'low', label: 'Докупить', dot: 'dot-low', badge: 'badge-low' };
    }
    if (inTransit > 0) {
      return { code: 'ok_transit', label: `В норме · +${inTransit} в пути`, dot: 'dot-transit', badge: 'badge-ok' };
    }
    return { code: 'ok', label: 'В норме', dot: 'dot-ok', badge: 'badge-ok' };
  }

  function getHwDeficits() {
    return state.hardware.filter(h => getHwStatus(h).code === 'low');
  }

  function getPartTransitQty(part) {
    const nameKey = normPart(part.name);
    return (state.transit || [])
      .filter(t => t.kind === 'part' && ((t.partId && t.partId === part.id) || (!t.partId && normPart(t.name) === nameKey)))
      .reduce((sum, t) => sum + (Number(t.qty) || 0), 0);
  }

  function getPartStatus(part) {
    const trQty = getPartTransitQty(part);
    if (part.qty < part.min) {
      if (part.qty + trQty >= part.min) {
        return { code: 'transit', label: `Едет +${trQty} шт.`, badge: 'badge-transit', trQty };
      }
      return { code: 'low', label: 'Докупить', badge: 'badge-low', trQty };
    }
    if (trQty > 0) return { code: 'ok_transit', label: `В норме · +${trQty}`, badge: 'badge-ok', trQty };
    return { code: 'ok', label: 'В норме', badge: 'badge-ok', trQty };
  }

  function getPartDeficits() {
    return (state.parts || []).filter(p => getPartStatus(p).code === 'low');
  }

  function getMaintTaskState(task, printerHours = 0) {
    const intervalDays = Math.max(1, Number(task.intervalDays) || 30);
    const intervalHours = Math.max(0, Number(task.intervalHours) || 0);
    const curHours = Math.max(0, Number(printerHours) || 0);
    const lastHours = Math.max(0, Number(task.lastDoneHours) || 0);

    let daysLeft = null;
    let nextIso = '';
    if (task.lastDone && /^\d{4}-\d{2}-\d{2}$/.test(task.lastDone)) {
      nextIso = addDaysIso(task.lastDone, intervalDays);
      daysLeft = getDaysUntilEta(nextIso);
    }

    let hoursLeft = null;
    if (intervalHours > 0 && (curHours > 0 || lastHours > 0)) {
      const elapsedH = Math.max(0, curHours - lastHours);
      hoursLeft = intervalHours - elapsedH;
    }

    if (daysLeft === null && hoursLeft === null) {
      return { code: 'none', daysLeft: null, hoursLeft: null, nextIso: '', label: 'Не отмечено', cls: 'is-none', sortOrder: 1 };
    }

    const dayOverdue = daysLeft !== null && daysLeft < 0;
    const hourOverdue = hoursLeft !== null && hoursLeft <= 0;
    if (dayOverdue || hourOverdue) {
      const parts = [];
      if (dayOverdue) parts.push(`+${Math.abs(daysLeft)} дн.`);
      if (hourOverdue) parts.push(hoursLeft < 0 ? `+${Math.abs(hoursLeft)} ч` : '0 ч');
      return { code: 'overdue', daysLeft, hoursLeft, nextIso, label: `⚠ ${parts.join(' · ')}`, cls: 'is-overdue', sortOrder: 0 };
    }

    const daySoon = daysLeft !== null && daysLeft <= 3;
    const hourSoon = hoursLeft !== null && hoursLeft <= 15;
    if (daySoon || hourSoon) {
      const parts = [];
      if (daySoon) parts.push(daysLeft === 0 ? 'сегодня' : `${daysLeft} дн.`);
      if (hourSoon) parts.push(`${hoursLeft} ч`);
      return { code: 'soon', daysLeft, hoursLeft, nextIso, label: parts.join(' · '), cls: 'is-soon', sortOrder: daysLeft === 0 ? 1 : 2 };
    }

    const okLabel = (daysLeft !== null && hoursLeft !== null)
      ? `${daysLeft} дн. / ${hoursLeft} ч`
      : (daysLeft !== null ? `через ${daysLeft} дн.` : `через ${hoursLeft} ч`);
    return { code: 'ok', daysLeft, hoursLeft, nextIso, label: okLabel, cls: 'is-ok', sortOrder: 3 };
  }

  function getFleetAlertStats() {
    let overdueTasks = 0;
    let soonTasks = 0;
    let okTasks = 0;
    (state.printers || []).forEach(pr => {
      if (pr.status === 'idle') return;
      (pr.tasks || []).forEach(tk => {
        const st = getMaintTaskState(tk, pr.hours);
        if (st.code === 'overdue') overdueTasks += 1;
        else if (st.code === 'soon') soonTasks += 1;
        else if (st.code === 'ok') okTasks += 1;
      });
    });
    const partDeficits = getPartDeficits().length;
    const totalUrgent = overdueTasks + soonTasks + partDeficits;
    return { overdueTasks, soonTasks, okTasks, partDeficits, totalUrgent };
  }


  function needsDrying(spool) {
    if (spool.mat !== 'PETG' && spool.mat !== 'TPU' && spool.mat !== 'PA' && spool.mat !== 'ASA') return false;
    const d = daysSince(spool.lastDried);
    return d === null || d > 14;
  }

  // --- Lazy Rendering ---
  function renderActiveView() {
    updateOnlineStatus();
    renderKPIs();
    renderTabsState();
    if (activeTab === 'overview') renderOverview();
    else if (activeTab === 'stock') renderStock();
    else if (activeTab === 'buy') renderBuy();
    else if (activeTab === 'transit') renderTransit();
    else if (activeTab === 'calc') renderCalc();
    else if (activeTab === 'fleet') renderFleet();
  }

  function renderTabsState() {
    document.querySelectorAll('.tab-view').forEach(v => v.classList.add('hidden'));
    document.getElementById(`view-${activeTab}`).classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === activeTab);
    });
    document.querySelectorAll('.mob-nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === activeTab);
    });
    const fleetBtn = document.getElementById('openFleetBtn');
    if (fleetBtn) fleetBtn.classList.toggle('active', activeTab === 'fleet');
  }

  function renderKPIs() {
    const totalNetG = state.spools.reduce((s, x) => s + (Number(x.net) || 0), 0);
    const totalResG = state.spools.reduce((s, x) => s + (Number(x.reserved) || 0), 0);
    const hwVal = state.hardware.reduce((s, h) => s + (Number(h.qty) || 0) * (Number(h.price) || 0), 0);
    const partsVal = (state.parts || []).reduce((s, p) => s + (Number(p.qty) || 0) * (Number(p.price) || 0), 0);
    const totalStockVal = state.spools.reduce((s, x) => s + (Number(x.net) || 0) * spoolCostPerGram(x), 0) + hwVal + partsVal;
    const transitG = state.transit.filter(x => !isNonFilamentKind(x.kind)).reduce((s, x) => s + (Number(x.qty) || 1) * (Number(x.gramsPerRoll) || 1000), 0);
    const transitHwQty = state.transit.filter(x => isNonFilamentKind(x.kind)).reduce((s, x) => s + (Number(x.qty) || 0), 0);
    const transitVal = state.transit.reduce((s, x) => s + (Number(x.price) || 0) * (Number(x.qty) || 1), 0);
    const overdueCount = state.transit.filter(t => getOverdueDays(t.eta) > 0).length;
    const dismissedSet = new Set(state.dismissedDeficits || []);
    const activeFilDeficits = getDeficitGroups().filter(g => !dismissedSet.has(g.key)).length;
    const activeHwDeficits = getHwDeficits().filter(h => !dismissedSet.has('hw:' + h.id)).length;
    const activePartDeficits = getPartDeficits().filter(p => !dismissedSet.has('part:' + p.id)).length;
    const deficitCount = activeFilDeficits + activeHwDeficits + activePartDeficits;
    const buyCount = deficitCount + state.toBuy.length;
    const buyBudget = state.toBuy.reduce((s, x) => s + (Number(x.price) || 0) * (Number(x.qty) || 1), 0);

    document.getElementById('kpiBar').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-top"><span>Склад</span><span class="tabular">${state.spools.length} шт.${totalResG > 0 ? ` · рез. ${(totalResG/1000).toFixed(1)}кг` : ''}</span></div>
        <div class="kpi-val tabular">${(totalNetG / 1000).toFixed(1)} кг <span class="kpi-sub">· ${fmtNum(totalStockVal)} ₸</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span>В пути</span><span class="tabular" style="${overdueCount ? 'color:var(--rose); font-weight:700;' : ''}">${state.transit.length} зак.${overdueCount ? ` · ⚠${overdueCount}` : ''}</span></div>
        <div class="kpi-val tabular" style="color:${overdueCount ? 'var(--rose)' : 'var(--sky)'};">${(transitG / 1000).toFixed(1)} кг${transitHwQty ? ` +${transitHwQty}шт` : ''} <span class="kpi-sub">· ${fmtNum(transitVal)} ₸</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span>Докупить</span><span class="kpi-sub tabular">~${fmtNum(buyBudget)} ₸</span></div>
        <div class="kpi-val tabular" style="color:${deficitCount > 0 ? 'var(--rose)' : 'var(--brand)'};">${buyCount} поз.</div>
      </div>
    `;

    ['buyBadgeDesktop', 'buyBadgeMob'].forEach(id => {
      const el = document.getElementById(id);
      el.textContent = buyCount;
      el.classList.toggle('hidden', buyCount === 0);
    });
    ['transitBadgeDesktop', 'transitBadgeMob'].forEach(id => {
      const el = document.getElementById(id);
      el.textContent = state.transit.length;
      el.classList.toggle('hidden', state.transit.length === 0);
    });
    const fleetAlerts = getFleetAlertStats();
    const fleetBadge = document.getElementById('fleetAlertBadge');
    if (fleetBadge) {
      fleetBadge.textContent = fleetAlerts.totalUrgent;
      fleetBadge.classList.toggle('hidden', fleetAlerts.totalUrgent === 0);
      fleetBadge.classList.toggle('is-warn', fleetAlerts.overdueTasks === 0 && fleetAlerts.partDeficits === 0 && fleetAlerts.soonTasks > 0);
    }
  }

  function clearDismissedDeficit(key) {
    if (!key || !Array.isArray(state.dismissedDeficits) || !state.dismissedDeficits.length) return;
    const fcKey = 'fc:' + key;
    if (state.dismissedDeficits.includes(key) || state.dismissedDeficits.includes(fcKey)) {
      state.dismissedDeficits = state.dismissedDeficits.filter(x => x !== key && x !== fcKey);
    }
  }

  function countLinkedColorRefs(oldKey) {
    if (!oldKey) return { buy: 0, transit: 0, archive: 0, usageDays: 0, dismissed: 0, total: 0 };
    const buy = (state.toBuy || []).filter(b => !isNonFilamentKind(b.kind) && normKey(b.mat, b.finish, b.color) === oldKey).length;
    const transit = (state.transit || []).filter(t => !isNonFilamentKind(t.kind) && normKey(t.mat, t.finish, t.color) === oldKey).length;
    const archive = (state.archive || []).filter(a => normKey(a.mat, a.finish, a.color) === oldKey).length;
    let usageDays = 0;
    Object.values(state.usageByDay || {}).forEach(d => {
      if (d && d.items && d.items[oldKey]) usageDays += 1;
    });
    const fcKey = 'fc:' + oldKey;
    const dismissed = (state.dismissedDeficits || []).filter(k => k === oldKey || k === fcKey).length;
    return { buy, transit, archive, usageDays, dismissed, total: buy + transit + archive + usageDays + dismissed };
  }

  function propagateFilamentRename(oldRef, newRef) {
    const oldKey = normKey(oldRef.mat, oldRef.finish, oldRef.color);
    const newKey = normKey(newRef.mat, newRef.finish, newRef.color);
    if (!oldKey || !newKey || oldKey === newKey) {
      return { buy: 0, transit: 0, archive: 0, usageDays: 0, dismissed: 0, total: 0 };
    }
    const newHex = safeHex(newRef.hex, '#94a3b8');
    let buy = 0;
    let transit = 0;
    let archive = 0;
    let usageDays = 0;
    let dismissed = 0;

    (state.toBuy || []).forEach(b => {
      if (!isNonFilamentKind(b.kind) && normKey(b.mat, b.finish, b.color) === oldKey) {
        b.mat = newRef.mat;
        b.finish = newRef.finish;
        b.color = newRef.color;
        b.hex = newHex;
        buy += 1;
      }
    });

    (state.transit || []).forEach(t => {
      if (!isNonFilamentKind(t.kind) && normKey(t.mat, t.finish, t.color) === oldKey) {
        t.mat = newRef.mat;
        t.finish = newRef.finish;
        t.color = newRef.color;
        t.hex = newHex;
        transit += 1;
      }
    });

    (state.archive || []).forEach(a => {
      if (normKey(a.mat, a.finish, a.color) === oldKey) {
        a.mat = newRef.mat;
        a.finish = newRef.finish;
        a.color = newRef.color;
        a.hex = newHex;
        archive += 1;
      }
    });

    if (Array.isArray(state.dismissedDeficits) && state.dismissedDeficits.length) {
      const fcOld = 'fc:' + oldKey;
      const fcNew = 'fc:' + newKey;
      const mapped = state.dismissedDeficits.map(k => {
        if (k === oldKey) { dismissed += 1; return newKey; }
        if (k === fcOld) { dismissed += 1; return fcNew; }
        return k;
      });
      if (dismissed > 0) state.dismissedDeficits = Array.from(new Set(mapped));
    }

    const oldMatGrp = matGroupName(oldRef.mat);
    const newMatGrp = matGroupName(newRef.mat);
    Object.values(state.usageByDay || {}).forEach(d => {
      if (!d || !d.items || !d.items[oldKey]) return;
      const oldIt = d.items[oldKey];
      const moveG = Math.max(0, Math.round(Number(oldIt.g) || 0));
      const moveC = Math.max(0, Math.round(Number(oldIt.c) || 0));
      if (!d.items[newKey]) {
        d.items[newKey] = {
          mat: newRef.mat,
          finish: newRef.finish,
          color: newRef.color,
          hex: newHex,
          g: moveG,
          c: moveC
        };
      } else {
        d.items[newKey].mat = newRef.mat;
        d.items[newKey].finish = newRef.finish;
        d.items[newKey].color = newRef.color;
        d.items[newKey].hex = newHex;
        d.items[newKey].g = Math.round((Number(d.items[newKey].g) || 0) + moveG);
        d.items[newKey].c = Math.round((Number(d.items[newKey].c) || 0) + moveC);
      }
      delete d.items[oldKey];
      if (oldMatGrp !== newMatGrp && (moveG > 0 || moveC > 0)) {
        if (!d.m || typeof d.m !== 'object') d.m = {};
        if (!d.mc || typeof d.mc !== 'object') d.mc = {};
        const prevOldG = Number(d.m[oldMatGrp]) || 0;
        const actualMoveG = Math.min(prevOldG, moveG);
        if (actualMoveG > 0) {
          d.m[oldMatGrp] = Math.max(0, Math.round(prevOldG - actualMoveG));
          if (d.m[oldMatGrp] <= 0) delete d.m[oldMatGrp];
          d.m[newMatGrp] = Math.round((Number(d.m[newMatGrp]) || 0) + actualMoveG);
        }
        const prevOldC = Number(d.mc[oldMatGrp]) || 0;
        const actualMoveC = Math.min(prevOldC, moveC);
        if (actualMoveC > 0) {
          d.mc[oldMatGrp] = Math.max(0, Math.round(prevOldC - actualMoveC));
          if (d.mc[oldMatGrp] <= 0) delete d.mc[oldMatGrp];
          d.mc[newMatGrp] = Math.round((Number(d.mc[newMatGrp]) || 0) + actualMoveC);
        }
      }
      usageDays += 1;
    });

    return { buy, transit, archive, usageDays, dismissed, total: buy + transit + archive + usageDays + dismissed };
  }


  function computeConsumptionAnalytics() {
    const leadDaysPref = Number(uiPrefs.deliveryLeadDays) === 30 ? 30 : 21;
    const usageDaysCount = state.usageByDay ? Object.keys(state.usageByDay).length : 0;
    const sig = `${todayIso()}|${state.updatedAt || 0}|${leadDaysPref}|${(state.spools || []).length}|${(state.archive || []).length}|${(state.transit || []).length}|${usageDaysCount}`;
    if (analyticsCacheVal && analyticsCacheSig === sig) {
      return analyticsCacheVal;
    }
    const matTotals = new Map();
    const groupMap = new Map();
    let totalConsumed = 0;
    let totalCost = 0;
    let totalPrints = 0;

    function addEntry(item, isArchived) {
      const st = getSpoolStats(item);
      const initFallback = Math.max(100, Number(item.initial) || 1000);
      const hasArchConsumed = item.totalConsumed !== undefined && item.totalConsumed !== null && item.totalConsumed !== '' && Number.isFinite(Number(item.totalConsumed));
      const consumed = isArchived ? (hasArchConsumed ? Math.max(0, Number(item.totalConsumed)) : initFallback) : st.consumed;
      const prints = st.prints;
      const cpg = (Number(item.price) || 0) / initFallback;
      totalConsumed += consumed;
      totalCost += consumed * cpg;
      totalPrints += prints;

      const mName = matGroupName(item.mat);
      matTotals.set(mName, (matTotals.get(mName) || 0) + consumed);

      const key = normKey(item.mat, item.finish, item.color);
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          key,
          mat: item.mat,
          finish: item.finish,
          color: item.color,
          hex: safeHex(item.hex),
          brand: item.brand || '',
          totalConsumed: 0,
          totalDays: 0,
          totalPrints: 0,
          currentNet: 0,
          currentAvail: 0,
          transitGrams: 0,
          spoolsCount: 0,
          archivedCount: 0,
          minNeed: 250,
          earliestStart: '',
          latestUsed: ''
        });
      }
      const g = groupMap.get(key);
      g.totalConsumed += consumed;
      g.totalPrints += prints;
      if (st.daysActive > 0 && consumed > 0) g.totalDays += st.daysActive;
      const sIso = st.startIso || '';
      if (/^\d{4}-\d{2}-\d{2}$/.test(sIso) && (!g.earliestStart || sIso < g.earliestStart)) {
        g.earliestStart = sIso;
      }
      const lIso = String(item.lastUsed || item.archivedAt || sIso || '').trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(lIso) && (!g.latestUsed || lIso > g.latestUsed)) {
        g.latestUsed = lIso;
      }
      if (isArchived) {
        g.archivedCount += 1;
      } else {
        g.spoolsCount += 1;
        g.currentNet += Number(item.net) || 0;
        g.currentAvail += spoolAvail(item);
        g.minNeed = Math.max(g.minNeed, Number(item.min) || 0);
        if (item.brand && item.brand !== 'Склад') g.brand = item.brand;
      }
    }

    (state.spools || []).forEach(s => addEntry(s, false));
    (state.archive || []).forEach(a => addEntry(a, true));

    (state.transit || []).forEach(t => {
      if (isNonFilamentKind(t.kind)) return;
      const k = normKey(t.mat, t.finish, t.color);
      if (groupMap.has(k)) {
        groupMap.get(k).transitGrams += (Number(t.qty) || 1) * (Number(t.gramsPerRoll) || 1000);
      }
    });

    // Rolling 14-28 day consumption window from permanent daily ledger (usageByDay)
    const today = todayIso();
    const usageDays = Object.keys(state.usageByDay || {})
      .filter(dk => /^\d{4}-\d{2}-\d{2}$/.test(dk) && (state.usageByDay[dk]?.g || 0) > 0)
      .sort();
    let ledgerSpanDays = 0;
    if (usageDays.length) {
      const firstDt = parseIsoDate(usageDays[0]);
      const todayDt = parseIsoDate(today);
      if (firstDt && todayDt) {
        ledgerSpanDays = Math.max(1, Math.floor((todayDt.getTime() - firstDt.getTime()) / 86400000) + 1);
      }
    }
    const rollingWindowDays = ledgerSpanDays >= 14 ? Math.min(28, ledgerSpanDays) : 0;
    const rollingStartIso = rollingWindowDays > 0 ? addDaysIso(today, -(rollingWindowDays - 1)) : '';
    const rollingByKey = new Map();
    if (rollingWindowDays > 0) {
      usageDays.forEach(dk => {
        if (dk < rollingStartIso || dk > today) return;
        const items = state.usageByDay[dk]?.items || {};
        Object.keys(items).forEach(ik => {
          const ig = Number(items[ik]?.g) || 0;
          if (ig > 0) rollingByKey.set(ik, (rollingByKey.get(ik) || 0) + ig);
        });
      });
    }

    const todayDtForSpan = parseIsoDate(today);
    const leadDays = Number(uiPrefs.deliveryLeadDays) === 30 ? 30 : 21;
    const groups = Array.from(groupMap.values()).map(g => {
      const rollingGrams = rollingWindowDays > 0 ? (rollingByKey.get(g.key) || 0) : 0;
      let groupSpanDays = 0;
      if (g.earliestStart && todayDtForSpan) {
        const esDt = parseIsoDate(g.earliestStart);
        if (esDt) groupSpanDays = Math.max(1, Math.floor((todayDtForSpan.getTime() - esDt.getTime()) / 86400000) + 1);
      }
      let daysSinceLast = 0;
      if (g.latestUsed && todayDtForSpan) {
        const luDt = parseIsoDate(g.latestUsed);
        if (luDt) daysSinceLast = Math.max(0, Math.floor((todayDtForSpan.getTime() - luDt.getTime()) / 86400000));
      }
      const isEstablishedOrDormant = g.totalDays >= 14 || groupSpanDays >= 14 || daysSinceLast >= 14;
      const useRolling = rollingWindowDays >= 14 && isEstablishedOrDormant;
      const effectiveWindow = useRolling
        ? Math.min(rollingWindowDays, Math.max(14, groupSpanDays || rollingWindowDays))
        : 0;
      const hasMinBase = useRolling || g.totalDays >= 3;
      const gramsPerDay = useRolling
        ? (rollingGrams > 0 ? Number((rollingGrams / effectiveWindow).toFixed(1)) : 0)
        : (hasMinBase && g.totalConsumed > 0 ? Number((g.totalConsumed / g.totalDays).toFixed(1)) : 0);
      const gramsPerWeek = Math.round(gramsPerDay * 7);
      const effectiveStock = Math.max(0, g.currentAvail) + g.transitGrams;
      const estDaysLeft = gramsPerDay > 0 ? Math.round(effectiveStock / gramsPerDay) : null;
      const priceInfo = suggestFilamentPrice(g.mat, g.finish, g.brand);
      const targetGrams = gramsPerDay > 0
        ? Math.round(gramsPerDay * leadDays)
        : Math.max(1000, g.totalConsumed);
      const shortfallGrams = Math.max(1000, targetGrams - effectiveStock);
      const recommendedQty = Math.max(1, Math.min(10, Math.ceil(shortfallGrams / 1000)));
      return {
        ...g,
        hasMinBase,
        gramsPerDay,
        gramsPerWeek,
        rateWindowDays: effectiveWindow,
        effectiveStock,
        estDaysLeft,
        recommendedQty,
        suggestedPrice: priceInfo.price,
        priceReason: priceInfo.reason
      };
    });

    const topGroups = [...groups]
      .filter(g => g.totalConsumed > 0)
      .sort((a, b) => b.totalConsumed - a.totalConsumed);

    const totalGramsPerDay = groups.reduce((acc, g) => acc + g.gramsPerDay, 0);
    const totalGramsPerWeek = Math.round(totalGramsPerDay * 7);

    const recommendations = groups
      .map(g => {
        const normalMatch = g.hasMinBase && g.totalConsumed >= 100 && (
          (g.estDaysLeft !== null && g.estDaysLeft <= leadDays) ||
          (g.gramsPerDay > 0 && g.effectiveStock < Math.max(400, g.minNeed * 1.4))
        );
        const heavyLowDataMatch = !g.hasMinBase && g.totalConsumed >= 500 && g.effectiveStock < Math.max(g.totalConsumed, g.minNeed * 2);
        return { ...g, lowDataFallback: !normalMatch && heavyLowDataMatch, _recMatch: normalMatch || heavyLowDataMatch };
      })
      .filter(g => g._recMatch)
      .sort((a, b) => {
        const da = a.estDaysLeft !== null ? a.estDaysLeft : (a.lowDataFallback ? 15 : 999);
        const db = b.estDaysLeft !== null ? b.estDaysLeft : (b.lowDataFallback ? 15 : 999);
        return (da - db) || (b.totalConsumed - a.totalConsumed);
      });

    const matBreakdown = Array.from(matTotals.entries())
      .map(([mat, grams]) => ({
        mat,
        grams,
        pct: totalConsumed > 0 ? Math.round((grams / totalConsumed) * 100) : 0
      }))
      .sort((a, b) => b.grams - a.grams);

    // Brand rating summary from Archive (quality stars, avg price/g, spool count)
    const brandMap = new Map();
    (state.archive || []).forEach(a => {
      const rawBrand = String(a.brand || '').trim() || 'Без бренда';
      const bKey = normPart(rawBrand);
      if (!brandMap.has(bKey)) {
        brandMap.set(bKey, {
          brand: rawBrand,
          count: 0,
          ratingSum: 0,
          priceSum: 0,
          cpgSum: 0,
          consumedSum: 0,
          mats: new Set()
        });
      }
      const b = brandMap.get(bKey);
      const init = Math.max(100, Number(a.initial) || 1000);
      const price = Math.max(0, Number(a.price) || 0);
      b.count += 1;
      b.ratingSum += Math.max(1, Math.min(5, Number(a.rating) || 4));
      b.priceSum += price;
      b.cpgSum += price / init;
      b.consumedSum += (a.totalConsumed !== undefined && a.totalConsumed !== null && a.totalConsumed !== '' && Number.isFinite(Number(a.totalConsumed))) ? Math.max(0, Number(a.totalConsumed)) : init;
      if (a.mat) b.mats.add(a.mat);
    });

    const brandRatings = Array.from(brandMap.values())
      .map(b => ({
        brand: b.brand,
        count: b.count,
        avgRating: Number((b.ratingSum / b.count).toFixed(1)),
        avgPrice: Math.round(b.priceSum / b.count),
        avgCpg: Number((b.cpgSum / b.count).toFixed(2)),
        consumedGrams: b.consumedSum,
        mats: Array.from(b.mats)
      }))
      .sort((a, b) => (b.avgRating - a.avgRating) || (b.count - a.count) || (a.avgCpg - b.avgCpg));

    analyticsCacheSig = sig;
    analyticsCacheVal = {
      totalConsumed,
      totalCost,
      totalPrints,
      totalGramsPerWeek,
      matBreakdown,
      leadDays,
      topGroups,
      recommendations,
      brandRatings
    };
    return analyticsCacheVal;
  }


  function computePeriodAnalytics(mode = 'week', matFilter = 'ALL') {
    const today = todayIso();
    const todayDt = parseIsoDate(today) || new Date();
    const curYear = todayDt.getFullYear();
    const curMonthIdx = todayDt.getMonth(); // 0..11
    const usageMap = state.usageByDay || {};
    const allDates = Object.keys(usageMap).filter(dk => /^\d{4}-\d{2}-\d{2}$/.test(dk)).sort();

    const buckets = [];
    const bucketByKey = new Map();

    if (mode === 'week') {
      const curMon = getWeekStartIso(today);
      const numWeeks = 8;
      for (let i = numWeeks - 1; i >= 0; i--) {
        const mon = addDaysIso(curMon, -7 * i);
        const sun = addDaysIso(mon, 6);
        const b = {
          key: mon,
          shortLabel: formatShortDateRu(mon),
          fullLabel: `${formatShortDateRu(mon)} – ${formatShortDateRu(sun)}`,
          isCurrent: i === 0,
          grams: 0,
          cost: 0,
          inGrams: 0,
          inCost: 0,
          hwQty: 0,
          hwCost: 0,
          inHwCost: 0,
          partQty: 0,
          partCost: 0,
          inPartCost: 0,
          mats: {},
          itemsMap: new Map()
        };
        buckets.push(b);
        bucketByKey.set(mon, b);
      }
    } else {
      let numMonths = 6;
      if (allDates.length) {
        const firstDt = parseIsoDate(allDates[0]);
        if (firstDt) {
          const span = (curYear - firstDt.getFullYear()) * 12 + (curMonthIdx - firstDt.getMonth()) + 1;
          numMonths = Math.max(6, Math.min(12, span));
        }
      }
      for (let i = numMonths - 1; i >= 0; i--) {
        const dt = new Date(curYear, curMonthIdx - i, 1);
        const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
        const b = {
          key: ym,
          shortLabel: formatMonthShortRu(ym, curYear),
          fullLabel: formatMonthFullRu(ym),
          isCurrent: i === 0,
          grams: 0,
          cost: 0,
          inGrams: 0,
          inCost: 0,
          hwQty: 0,
          hwCost: 0,
          inHwCost: 0,
          partQty: 0,
          partCost: 0,
          inPartCost: 0,
          mats: {},
          itemsMap: new Map()
        };
        buckets.push(b);
        bucketByKey.set(ym, b);
      }
    }

    allDates.forEach(dk => {
      const pKey = mode === 'week' ? getWeekStartIso(dk) : dk.slice(0, 7);
      const b = bucketByKey.get(pKey);
      if (!b) return;
      const d = usageMap[dk];
      if (!d) return;

      if (matFilter === 'ALL') {
        b.grams += Number(d.g) || 0;
        b.cost += Number(d.c) || 0;
        b.inGrams += Number(d.inG) || 0;
        b.inCost += Number(d.inC) || 0;
        b.hwQty += Number(d.hwQ) || 0;
        b.hwCost += Number(d.hwC) || 0;
        b.inHwCost += Number(d.inHwC) || 0;
        b.partQty += Number(d.partQ) || 0;
        b.partCost += Number(d.partC) || 0;
        b.inPartCost += Number(d.inPartC) || 0;
        Object.keys(d.m || {}).forEach(mg => {
          b.mats[mg] = (b.mats[mg] || 0) + (Number(d.m[mg]) || 0);
        });
      } else {
        const mgG = Number(d.m?.[matFilter]) || 0;
        const mgC = Number(d.mc?.[matFilter]) || 0;
        const mgInG = Number(d.inM?.[matFilter]) || 0;
        const mgInC = Number(d.inMc?.[matFilter]) || 0;
        b.grams += mgG;
        b.cost += mgC;
        b.inGrams += mgInG;
        b.inCost += mgInC;
        if (mgG > 0) b.mats[matFilter] = (b.mats[matFilter] || 0) + mgG;
      }

      const items = d.items || {};
      Object.keys(items).forEach(ik => {
        const it = items[ik];
        if (!it || (Number(it.g) || 0) <= 0) return;
        if (matFilter !== 'ALL' && matGroupName(it.mat) !== matFilter) return;
        if (!b.itemsMap.has(ik)) {
          b.itemsMap.set(ik, {
            key: ik,
            mat: it.mat,
            finish: it.finish,
            color: it.color,
            hex: safeHex(it.hex),
            grams: 0,
            cost: 0
          });
        }
        const entry = b.itemsMap.get(ik);
        entry.grams += Number(it.g) || 0;
        entry.cost += Number(it.c) || 0;
      });
    });

    const finalized = buckets.map(b => {
      const items = Array.from(b.itemsMap.values()).sort((a, c) => c.grams - a.grams);
      const matList = Object.keys(b.mats)
        .map(m => ({ mat: m, grams: Math.round(b.mats[m]), pct: b.grams > 0 ? Math.round((b.mats[m] / b.grams) * 100) : 0 }))
        .filter(x => x.grams > 0)
        .sort((a, c) => c.grams - a.grams);
      return {
        key: b.key,
        shortLabel: b.shortLabel,
        fullLabel: b.fullLabel,
        isCurrent: b.isCurrent,
        grams: Math.round(b.grams),
        cost: Math.round(b.cost),
        inGrams: Math.round(b.inGrams),
        inCost: Math.round(b.inCost),
        netBalanceGrams: Math.round(b.inGrams - b.grams),
        hwQty: Math.round(b.hwQty),
        hwCost: Math.round(b.hwCost),
        inHwCost: Math.round(b.inHwCost),
        partQty: Math.round(b.partQty),
        partCost: Math.round(b.partCost),
        inPartCost: Math.round(b.inPartCost),
        matList,
        items
      };
    });

    const cur = finalized[finalized.length - 1] || null;
    const prev = finalized.length >= 2 ? finalized[finalized.length - 2] : null;
    const deltaPct = (cur && prev && prev.grams > 0)
      ? Math.round(((cur.grams - prev.grams) / prev.grams) * 100)
      : null;

    let projectedGrams = null;
    let projectedCost = null;
    let paceLabel = '';
    if (cur && cur.grams > 0) {
      if (mode === 'month') {
        const dayOfMonth = todayDt.getDate();
        const daysInMonth = new Date(curYear, curMonthIdx + 1, 0).getDate();
        if (dayOfMonth >= 2 && dayOfMonth < daysInMonth) {
          projectedGrams = Math.round((cur.grams / dayOfMonth) * daysInMonth);
          projectedCost = Math.round((cur.cost / dayOfMonth) * daysInMonth);
          paceLabel = `Прогноз на конец месяца (${dayOfMonth}/${daysInMonth} дн.)`;
        }
      } else {
        const dow = todayDt.getDay();
        const dayOfWeek = dow === 0 ? 7 : dow;
        if (dayOfWeek >= 2 && dayOfWeek < 7) {
          projectedGrams = Math.round((cur.grams / dayOfWeek) * 7);
          projectedCost = Math.round((cur.cost / dayOfWeek) * 7);
          paceLabel = `Прогноз на конец недели (${dayOfWeek}/7 дн.)`;
        }
      }
    }

    const maxBarGrams = Math.max(
      100,
      ...finalized.map(b => Math.max(b.grams, b.inGrams))
    );
    const hasAnyData = finalized.some(b => b.grams > 0 || b.inGrams > 0 || b.hwCost > 0 || b.inHwCost > 0);

    return {
      mode,
      matFilter,
      buckets: finalized,
      current: cur,
      previous: prev,
      deltaPct,
      projectedGrams,
      projectedCost,
      paceLabel,
      maxBarGrams,
      hasAnyData
    };
  }

  function renderOverview() {
    const counts = {
      ALL: state.spools.length,
      PLA: state.spools.filter(s => s.mat === 'PLA').length,
      PETG: state.spools.filter(s => s.mat === 'PETG').length,
      TPU: state.spools.filter(s => s.mat === 'TPU').length
    };

    document.querySelectorAll('.ov-mat-chip').forEach(c => {
      const mat = c.dataset.ovMat;
      const label = mat === 'ALL' ? 'Все' : mat;
      c.textContent = `${label} ${counts[mat] ?? 0}`;
      c.classList.toggle('active', mat === ovFilterMat);
    });

    const mode = uiPrefs.overviewMode || 'grid';
    const sortMode = VALID_OV_SORTS.has(uiPrefs.overviewSort) ? uiPrefs.overviewSort : 'default';
    const sortSel = document.getElementById('ovSortSelect');
    if (sortSel) sortSel.value = sortMode;
    document.getElementById('ovModeGrid').classList.toggle('active', mode === 'grid');
    document.getElementById('ovModeTable').classList.toggle('active', mode === 'table');

    const stats = buildInventoryStats();
    const lowCount = state.spools.filter(s => getSpoolStatus(s, stats).code === 'low').length;
    const lowBtn = document.getElementById('ovFilterLow');
    if (lowBtn) {
      lowBtn.textContent = lowCount > 0 ? `Дефицит ${lowCount}` : 'Дефицит';
      lowBtn.classList.toggle('active-rose', ovFilterLow);
    }

    const list = state.spools.filter(s => {
      if (ovFilterMat !== 'ALL' && s.mat !== ovFilterMat) return false;
      if (ovFilterLow && getSpoolStatus(s, stats).code !== 'low') return false;
      return true;
    });

    const sortSpools = arr => {
      if (sortMode === 'default') return arr;
      return [...arr].sort((a, b) => {
        if (sortMode === 'net-asc') return (Number(a.net) || 0) - (Number(b.net) || 0);
        if (sortMode === 'net-desc') return (Number(b.net) || 0) - (Number(a.net) || 0);
        if (sortMode === 'alpha') return String(a.color || '').localeCompare(String(b.color || ''), 'ru');
        if (sortMode === 'stale') return (daysSince(b.lastUsed) ?? -1) - (daysSince(a.lastUsed) ?? -1);
        return 0;
      });
    };

    const container = document.getElementById('overviewContainer');

    if (!list.length) {
      container.innerHTML = `<div class="empty-state">${ovFilterLow ? 'Дефицита нет — все позиции в норме' : 'Катушки не найдены по текущему фильтру'}</div>`;
    } else if (mode === 'grid') {
      const groupMap = new Map();
      list.forEach(s => {
        const key = normKey(s.mat, s.finish, s.color);
        if (!groupMap.has(key)) {
          groupMap.set(key, {
            key,
            spools: [],
            mat: s.mat,
            finish: s.finish,
            color: s.color,
            hex: s.hex,
            totalNet: 0,
            totalReserved: 0,
            isLow: false,
            maxStaleDays: 0
          });
        }
        const g = groupMap.get(key);
        g.spools.push(s);
        g.totalNet += Number(s.net) || 0;
        g.totalReserved += Number(s.reserved) || 0;
        if (getSpoolStatus(s, stats).code === 'low') g.isLow = true;
        const d = daysSince(s.lastUsed);
        if (d !== null && d > g.maxStaleDays) g.maxStaleDays = d;
      });

      const sortTileGroups = arr => {
        if (sortMode === 'default') return arr;
        return [...arr].sort((a, b) => {
          if (sortMode === 'net-asc') return a.totalNet - b.totalNet;
          if (sortMode === 'net-desc') return b.totalNet - a.totalNet;
          if (sortMode === 'alpha') return String(a.color || '').localeCompare(String(b.color || ''), 'ru');
          if (sortMode === 'stale') return b.maxStaleDays - a.maxStaleDays;
          return 0;
        });
      };

      const renderTileHtml = g => {
        const sf = shortFinish(g.finish);
        const matLabel = sf ? `${g.mat} ${sf}` : g.mat;
        const hex = safeHex(g.hex);
        const isTrans = isTransparent(g);
        let ringClass = 'tile-ring-neutral';
        if (g.totalNet > 1000) ringClass = 'tile-ring-green';
        else if (g.totalNet < 250) ringClass = 'tile-ring-red';
        else if (g.totalNet < 500) ringClass = 'tile-ring-amber';

        const countBadge = g.spools.length > 1
          ? `<span class="tile-pill-count" title="Катушек: ${g.spools.length}">×${g.spools.length}</span>`
          : '';
        const resBadge = g.totalReserved > 0
          ? `<span class="tile-pill-res" title="В резерве: ${fmtNum(g.totalReserved)} г">Р</span>`
          : '';
        const repSt = getSpoolStatus(g.spools[0], stats);
        const titleText = `${g.color} · ${matLabel} · ${fmtNum(g.totalNet)} г${g.spools.length > 1 ? ` (${g.spools.length} катуш.)` : ''} · ${repSt.label}`;
        const dataAttr = g.spools.length === 1
          ? `data-ov-spool="${esc(g.spools[0].id)}"`
          : `data-ov-group="${esc(g.key)}"`;

        return `
          <button type="button" ${dataAttr} class="spool-tile spool-tile-solid ${ringClass}" title="${esc(titleText)}" aria-label="${esc(titleText)}">
            <div class="tile-solid-inner ${isTrans ? 'is-transparent-solid' : ''}" style="background-color:${hex};">
              <div class="tile-solid-top">
                <span class="tile-pill-mat">${esc(matLabel)}</span>
                ${(countBadge || resBadge) ? `<span class="tile-solid-badges">${resBadge}${countBadge}</span>` : ''}
              </div>
              <div class="tile-solid-bottom">
                <span class="tile-pill-weight">${fmtNum(g.totalNet)}г</span>
              </div>
            </div>
          </button>
        `;
      };

      const allGroups = Array.from(groupMap.values());
      if (ovFilterMat === 'ALL') {
        const byMat = new Map();
        allGroups.forEach(g => {
          const m = matGroupName(g.mat);
          if (!byMat.has(m)) byMat.set(m, []);
          byMat.get(m).push(g);
        });
        const orderedMats = Array.from(byMat.keys()).sort((a, b) => matGroupOrder(a) - matGroupOrder(b));
        container.innerHTML = orderedMats.map(m => {
          const items = sortTileGroups(byMat.get(m));
          const sumKg = (items.reduce((acc, x) => acc + x.totalNet, 0) / 1000).toFixed(1);
          const spoolCnt = items.reduce((acc, x) => acc + x.spools.length, 0);
          return `
            <div class="ov-group-section">
              <div class="ov-group-head">
                <span class="ov-group-title"><span class="badge ${matBadgeClass(m)}">${esc(m)}</span></span>
                <span class="ov-group-meta">${spoolCnt} шт. · ${sumKg} кг</span>
              </div>
              <div class="ov-grid">${items.map(renderTileHtml).join('')}</div>
            </div>
          `;
        }).join('');
      } else {
        const items = sortTileGroups(allGroups);
        container.innerHTML = `<div class="ov-grid">${items.map(renderTileHtml).join('')}</div>`;
      }
    } else {
      const renderTableRows = items => items.map(s => {
        const st = getSpoolStatus(s, stats);
        return `
          <tr>
            <td style="max-width:140px;">
              <button type="button" data-ov-spool="${esc(s.id)}" class="flex items-center gap-15 min-w-0" style="width:100%; text-align:left;">
                <span class="color-dot ${isTransparent(s) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(s.hex)};"></span>
                <span class="font-bold truncate">${esc(s.color)}</span>
                <span class="status-dot ${st.dot}" title="${esc(st.label)}"></span>
              </button>
            </td>
            <td style="white-space:nowrap;">
              <span class="badge ${matBadgeClass(s.mat)}">${esc(s.mat)}</span>
              ${s.reserved > 0 ? `<span class="badge badge-reserve">Р:${fmtNum(s.reserved)}</span>` : ''}
            </td>
            <td class="hide-sm text-muted truncate" style="max-width:130px;">${esc(s.brand)}</td>
            <td class="text-right font-bold tabular" style="white-space:nowrap;">${fmtNum(s.net)} г</td>
            <td class="text-right" style="white-space:nowrap;">
              <div class="flex items-center gap-15" style="justify-content:flex-end;">
                <button type="button" data-ov-action="deduct" data-id="${esc(s.id)}" class="table-act" title="Списать">−г</button>
                <button type="button" data-ov-action="weigh" data-id="${esc(s.id)}" class="table-act weigh" title="Взвесить">⚖</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      if (ovFilterMat === 'ALL') {
        const byMat = new Map();
        list.forEach(s => {
          const m = matGroupName(s.mat);
          if (!byMat.has(m)) byMat.set(m, []);
          byMat.get(m).push(s);
        });
        const orderedMats = Array.from(byMat.keys()).sort((a, b) => matGroupOrder(a) - matGroupOrder(b));
        container.innerHTML = orderedMats.map(m => {
          const items = sortSpools(byMat.get(m));
          const sumKg = (items.reduce((acc, x) => acc + (Number(x.net) || 0), 0) / 1000).toFixed(1);
          return `
            <div class="ov-group-section">
              <div class="ov-group-head">
                <span class="ov-group-title"><span class="badge ${matBadgeClass(m)}">${esc(m)}</span></span>
                <span class="ov-group-meta">${items.length} шт. · ${sumKg} кг</span>
              </div>
              <div class="table-card">
                <table class="ov-table">
                  <thead>
                    <tr>
                      <th>Цвет</th>
                      <th>Тип</th>
                      <th class="hide-sm">Бренд</th>
                      <th class="text-right">Нетто</th>
                      <th class="text-right">Действия</th>
                    </tr>
                  </thead>
                  <tbody>${renderTableRows(items)}</tbody>
                </table>
              </div>
            </div>
          `;
        }).join('');
      } else {
        const sortedList = sortSpools(list);
        container.innerHTML = `
          <div class="table-card">
            <table class="ov-table">
              <thead>
                <tr>
                  <th>Цвет</th>
                  <th>Тип</th>
                  <th class="hide-sm">Бренд</th>
                  <th class="text-right">Нетто</th>
                  <th class="text-right">Действия</th>
                </tr>
              </thead>
              <tbody>${renderTableRows(sortedList)}</tbody>
            </table>
          </div>
        `;
      }
    }

    // Overview Transit Strip: filtered by ovFilterMat & grouped by material + ETA countdown
    const transitStrip = document.getElementById('overviewTransitStrip');
    const filteredTransit = state.transit
      .filter(t => {
        if (ovFilterMat === 'ALL') return true;
        return !isNonFilamentKind(t.kind) && t.mat === ovFilterMat;
      })
      .sort((a, b) => {
        const da = getDaysUntilEta(a.eta);
        const db = getDaysUntilEta(b.eta);
        return (da === null ? 99999 : da) - (db === null ? 99999 : db);
      });

    if (!filteredTransit.length) {
      transitStrip.classList.add('hidden');
      transitStrip.innerHTML = '';
    } else {
      transitStrip.classList.remove('hidden');
      const renderTransitPill = t => {
        const late = getOverdueDays(t.eta);
        const etaShort = formatEtaShort(t.eta);
        const etaBadge = etaShort ? `<span class="ov-transit-eta">${esc(etaShort)}</span>` : '';
        if (t.kind === 'hardware' || t.kind === 'part') {
          const isPart = t.kind === 'part';
          return `
            <button type="button" data-ov-receive="${esc(t.id)}" class="ov-transit-pill ${late > 0 ? 'is-late' : ''}" title="Нажмите для приёмки ${isPart ? 'запчасти' : 'фурнитуры'}">
              <span>${isPart ? '🔧' : '🔩'}</span>
              <span class="truncate">${esc(t.name)} ×${t.qty} шт.</span>
              ${etaBadge}
            </button>
          `;
        }
        return `
          <button type="button" data-ov-receive="${esc(t.id)}" class="ov-transit-pill ${late > 0 ? 'is-late' : ''}" title="Нажмите для приёмки">
            <span class="color-dot ${isTransparent(t) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(t.hex, '#38bdf8')};"></span>
            <span class="truncate">${esc(t.color)} ×${t.qty} (${((t.qty * t.gramsPerRoll) / 1000).toFixed(1)}кг)</span>
            ${etaBadge}
          </button>
        `;
      };

      const MAX_VISIBLE_TRANSIT = 6;
      const hasOverflow = filteredTransit.length > MAX_VISIBLE_TRANSIT;
      const visibleTransit = (!hasOverflow || ovTransitExpanded)
        ? filteredTransit
        : filteredTransit.slice(0, MAX_VISIBLE_TRANSIT);
      const hiddenCount = filteredTransit.length - visibleTransit.length;

      let bodyHtml = '';
      if (ovFilterMat === 'ALL') {
        const trGroups = new Map();
        visibleTransit.forEach(t => {
          const gKey = t.kind === 'part' ? 'Запчасти' : (t.kind === 'hardware' ? 'Фурнитура' : matGroupName(t.mat));
          if (!trGroups.has(gKey)) trGroups.set(gKey, []);
          trGroups.get(gKey).push(t);
        });
        const orderKey = k => (k === 'Фурнитура' ? 10 : (k === 'Запчасти' ? 11 : matGroupOrder(k)));
        const sortedKeys = Array.from(trGroups.keys()).sort((a, b) => orderKey(a) - orderKey(b));
        bodyHtml = sortedKeys.map(k => `
          <div class="ov-transit-group">
            <div class="ov-transit-group-label">${esc(k)}</div>
            <div class="ov-transit-pills">${trGroups.get(k).map(renderTransitPill).join('')}</div>
          </div>
        `).join('');
      } else {
        bodyHtml = `<div class="ov-transit-pills">${visibleTransit.map(renderTransitPill).join('')}</div>`;
      }

      const spoilerBtnHtml = hasOverflow
        ? `<button type="button" data-ov-transit-toggle="1" class="btn btn-xs btn-outline ov-transit-more-btn">${ovTransitExpanded ? 'Свернуть' : `Показать ещё (+${hiddenCount})`}</button>`
        : '';

      transitStrip.innerHTML = `
        <div class="ov-transit-head">
          <span>В пути${ovFilterMat !== 'ALL' ? ' · ' + esc(ovFilterMat) : ''} (${filteredTransit.length})</span>
          <button type="button" data-jump-tab="transit" style="color:var(--sky); font-size:10.5px; font-weight:700;">Все заказы →</button>
        </div>
        ${bodyHtml}
        ${spoilerBtnHtml}
      `;
    }
  }

  function syncStockSortOptions() {
    const sel = document.getElementById('stockSortSelect');
    if (!sel) return;
    let opts = [];
    let current = 'default';
    if (stockMode === 'filament') {
      opts = [
        ['default', '↕ Порядок'],
        ['net-asc', '↕ Остаток ↑'],
        ['net-desc', '↕ Остаток ↓'],
        ['price-asc', '↕ Цена ↑'],
        ['price-desc', '↕ Цена ↓'],
        ['alpha', '↕ А–Я'],
        ['stale', '↕ Давно не брали']
      ];
      current = uiPrefs.stockSortFil || 'default';
    } else if (stockMode === 'hardware') {
      opts = [
        ['default', '↕ Порядок'],
        ['qty-asc', '↕ Остаток ↑'],
        ['qty-desc', '↕ Остаток ↓'],
        ['price-asc', '↕ Цена ↑'],
        ['price-desc', '↕ Цена ↓'],
        ['alpha', '↕ А–Я']
      ];
      current = uiPrefs.stockSortHw || 'default';
    } else if (stockMode === 'archive') {
      opts = [
        ['date-desc', '↕ По дате (новые)'],
        ['price-asc', '↕ Цена ↑'],
        ['price-desc', '↕ Цена ↓'],
        ['rating-desc', '↕ Оценка ↓'],
        ['consumed-desc', '↕ Расход ↓'],
        ['alpha', '↕ А–Я']
      ];
      current = uiPrefs.stockSortArch || 'date-desc';
    }
    const sig = opts.map(o => o[0]).join(',');
    if (sel.dataset.optsSig !== sig) {
      sel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
      sel.dataset.optsSig = sig;
    }
    sel.value = opts.some(o => o[0] === current) ? current : (opts[0] ? opts[0][0] : 'default');
  }

  function renderArchiveStock() {
    document.querySelectorAll('.arch-mat-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.archMat === archFilterMat);
    });
    const q = stockSearchQuery.trim().toLowerCase();
    let list = (state.archive || []).filter(a => {
      if (archFilterMat !== 'ALL' && a.mat !== archFilterMat) return false;
      if (q) {
        const hay = `${a.origId} ${a.mat} ${a.finish} ${a.color} ${a.brand} ${a.review} ${a.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sortMode = uiPrefs.stockSortArch || 'date-desc';
    list = [...list].sort((a, b) => {
      if (sortMode === 'price-asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sortMode === 'price-desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
      if (sortMode === 'rating-desc') return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (sortMode === 'consumed-desc') return (Number(b.totalConsumed) || 0) - (Number(a.totalConsumed) || 0);
      if (sortMode === 'alpha') return String(a.color || '').localeCompare(String(b.color || ''), 'ru');
      return String(b.archivedAt || '').localeCompare(String(a.archivedAt || ''));
    });

    const listEl = document.getElementById('stockList');
    if (!list.length) {
      listEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${(state.archive || []).length ? 'В архиве ничего не найдено по фильтру' : 'Архив пуст. Когда катушка закончится, нажмите «В архив» в её настройках — здесь сохранятся бренд, цена, статистика расхода, калибровки и ваш отзыв.'}</div>`;
      return;
    }

    listEl.innerHTML = list.map(a => {
      const stars = '★'.repeat(a.rating || 4) + '☆'.repeat(Math.max(0, 5 - (a.rating || 4)));
      const perGram = ((Number(a.price) || 0) / Math.max(100, Number(a.initial) || 1000)).toFixed(2);
      const calib = [a.flow ? `Flow ${a.flow}` : '', a.kFactor ? `K ${a.kFactor}` : ''].filter(Boolean).join(' · ');
      const consumed = Number(a.totalConsumed) || Number(a.initial) || 1000;
      const statParts = [`Списано ${fmtNum(consumed)} г`];
      if (a.printCount > 0) statParts.push(`${a.printCount} печ.`);
      if (a.daysUsed > 0) statParts.push(`${a.daysUsed} дн.`);
      if (a.avgPerDay > 0) statParts.push(`~${a.avgPerDay} г/д`);

      return `
        <div class="card">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <div class="swatch-box ${isTransparent(a) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(a.hex)};"></div>
              <div class="min-w-0">
                <div class="flex items-center gap-15">
                  <span class="text-sm font-bold truncate">${esc(a.color)}</span>
                  <span class="badge ${matBadgeClass(a.mat)}">${esc(a.mat)}</span>
                </div>
                <div class="text-11 text-muted truncate">${esc(a.brand)} · ${esc(a.finish)}${a.origId ? ' · ' + esc(a.origId) : ''}</div>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="arch-stars" title="Оценка качества: ${a.rating}/5">${stars}</div>
              <div class="text-11 text-muted tabular">${esc(a.archivedAt || '')}</div>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 text-xs" style="margin-top:8px;">
            <span class="font-bold tabular">${fmtNum(a.price)} ₸ <span class="text-muted" style="font-weight:400;">(${perGram} ₸/г · ${fmtNum(a.initial)} г)</span></span>
          </div>

          <div class="spool-stat-line" style="margin-top:6px;">
            <span>📊 ${esc(statParts.join(' · '))}</span>
          </div>

          ${calib ? `<div class="text-11 text-muted" style="margin-top:4px;">Калибровка: <strong>${esc(calib)}</strong></div>` : ''}
          ${a.review ? `<div class="arch-review-box" style="margin-top:6px;">${esc(a.review)}</div>` : ''}
          ${a.note ? `<div class="text-11 text-muted" style="margin-top:4px;">Заметка: ${esc(a.note)}</div>` : ''}

          <div class="flex items-center gap-15" style="margin-top:10px;">
            <button type="button" data-action="arch-reorder" data-id="${esc(a.id)}" class="btn btn-xs btn-sky flex-1">🛒 Заказать снова</button>
            <button type="button" data-action="arch-edit" data-id="${esc(a.id)}" class="btn btn-xs btn-outline">✎</button>
            <button type="button" data-action="arch-del" data-id="${esc(a.id)}" class="btn btn-xs btn-rose-soft">✕</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderStatisticsStock() {
    const an = computeConsumptionAnalytics();
    const pMode = uiPrefs.statsPeriodMode === 'month' ? 'month' : 'week';
    const hasOtherMat = Object.values(state.usageByDay || {}).some(d =>
      (Number(d?.m?.['Другие']) || 0) > 0 || (Number(d?.inM?.['Другие']) || 0) > 0
    );
    if (!hasOtherMat && statsMatFilter === 'Другие') statsMatFilter = 'ALL';
    const statMatOptions = hasOtherMat ? ['ALL', 'PLA', 'PETG', 'TPU', 'Другие'] : ['ALL', 'PLA', 'PETG', 'TPU'];
    const pa = computePeriodAnalytics(pMode, statsMatFilter);
    if (!pa.buckets.some(b => b.key === statsSelectedPeriodKey)) {
      statsSelectedPeriodKey = pa.current ? pa.current.key : '';
    }
    const selBucket = pa.buckets.find(b => b.key === statsSelectedPeriodKey) || pa.current;

    const deltaHtml = (() => {
      if (!pa.current) return '';
      if (pa.deltaPct === null) {
        return `<span class="period-delta-pill period-delta-flat">${pa.previous && pa.previous.grams === 0 && pa.current.grams > 0 ? 'Новый старт' : 'Нет базы'}</span>`;
      }
      if (pa.deltaPct > 0) return `<span class="period-delta-pill period-delta-up">+${pa.deltaPct}% к прошл.</span>`;
      if (pa.deltaPct < 0) return `<span class="period-delta-pill period-delta-down">${pa.deltaPct}% к прошл.</span>`;
      return `<span class="period-delta-pill period-delta-flat">0% к прошл.</span>`;
    })();

    const balanceMeta = b => {
      if (!b) return { text: '0 г', cls: 'color:var(--text-muted);', sub: 'в балансе' };
      if (b.netBalanceGrams > 0) return { text: `+${(b.netBalanceGrams / 1000).toFixed(2)} кг`, cls: 'color:var(--emerald-text);', sub: 'запас растёт' };
      if (b.netBalanceGrams < 0) return { text: `−${(Math.abs(b.netBalanceGrams) / 1000).toFixed(2)} кг`, cls: 'color:var(--rose-text);', sub: 'склад расходуется' };
      return { text: '0 г', cls: 'color:var(--text-muted);', sub: 'в балансе' };
    };
    const selBal = balanceMeta(selBucket);
    const curBal = balanceMeta(pa.current);

    const periodCardHtml = `
      <div class="card">
        <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
          <div>
            <span class="text-sm font-bold">Динамика расхода и баланс склада</span>
            <div class="text-11 text-muted">Нажмите на столбец или период для детализации</div>
          </div>
          <div class="seg-group" role="group" aria-label="Период статистики">
            <button type="button" data-stat-period-mode="week" class="seg-btn seg-btn-xs ${pMode === 'week' ? 'active' : ''}">Недели</button>
            <button type="button" data-stat-period-mode="month" class="seg-btn seg-btn-xs ${pMode === 'month' ? 'active' : ''}">Месяцы</button>
          </div>
        </div>

        <div class="chip-row no-scrollbar">
          ${statMatOptions.map(m => `
            <button type="button" data-stat-mat="${m}" class="chip chip-xs ${statsMatFilter === m ? 'active' : ''}">${m === 'ALL' ? 'Все материалы' : m}</button>
          `).join('')}
        </div>

        <div class="period-pulse-grid">
          <div class="period-pulse-box">
            <div class="flex items-center justify-between gap-1">
              <span class="text-11 text-muted">${pMode === 'week' ? 'Эта неделя' : 'Этот месяц'}</span>
              ${deltaHtml}
            </div>
            <div class="font-bold tabular" style="font-size:15px;">
              ${pa.current ? (pa.current.grams / 1000).toFixed(2) : '0.00'} кг
              <span class="text-11 text-muted" style="font-weight:400;">· ${fmtNum(pa.current ? pa.current.cost : 0)} ₸</span>
            </div>
            <div class="text-11 text-muted tabular">
              Пополнено: +${pa.current ? (pa.current.inGrams / 1000).toFixed(2) : '0.00'} кг · <span style="${curBal.cls}">${curBal.sub}</span>
            </div>
          </div>

          <div class="period-pulse-box">
            <div class="text-11 text-muted">${pa.paceLabel || (pMode === 'week' ? 'Прогноз недели' : 'Прогноз месяца')}</div>
            ${pa.projectedGrams !== null ? `
              <div class="font-bold tabular" style="font-size:15px; color:var(--amber);">
                ~${(pa.projectedGrams / 1000).toFixed(2)} кг
                <span class="text-11 text-muted" style="font-weight:400;">· ~${fmtNum(pa.projectedCost)} ₸</span>
              </div>
              <div class="text-11 text-muted">ориентир бюджета при текущем темпе</div>
            ` : `
              <div class="font-bold tabular" style="font-size:14px; color:var(--text-muted);">—</div>
              <div class="text-11 text-muted">${pa.current && pa.current.grams > 0 ? 'появится со 2-го дня периода' : 'появится после первых взвешиваний'}</div>
            `}
          </div>
        </div>

        <div class="period-chart-legend">
          <div class="period-legend-items">
            <span><span class="period-legend-dot" style="background:var(--brand);"></span>Списано</span>
            <span><span class="period-legend-dot" style="background:var(--sky);"></span>Пополнено</span>
          </div>
          <span class="tabular">Пик: ${(pa.maxBarGrams / 1000).toFixed(1)} кг</span>
        </div>

        <div class="period-chart-scroll no-scrollbar">
          <div class="period-chart-grid">
            ${pa.buckets.map(b => {
              const outH = b.grams > 0 ? Math.max(6, Math.round((b.grams / pa.maxBarGrams) * 100)) : 0;
              const inH = b.inGrams > 0 ? Math.max(6, Math.round((b.inGrams / pa.maxBarGrams) * 100)) : 0;
              const isAct = selBucket && b.key === selBucket.key;
              return `
                <button type="button" data-stat-period="${esc(b.key)}" class="period-bar-col ${isAct ? 'active' : ''}" title="${esc(b.fullLabel)}: списано ${fmtNum(b.grams)} г, пополнено ${fmtNum(b.inGrams)} г">
                  <span class="period-bar-val">${esc(fmtCompactGrams(b.grams))}</span>
                  <div class="period-bar-pair">
                    <div class="period-bar-track"><div class="period-bar-fill is-out" style="height:${outH}%;"></div></div>
                    <div class="period-bar-track"><div class="period-bar-fill is-in" style="height:${inH}%;"></div></div>
                  </div>
                  <span class="period-bar-lbl">${esc(b.shortLabel)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${selBucket ? `
          <div class="period-drill-box">
            <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
              <div class="text-xs font-bold">
                Детализация: ${esc(selBucket.fullLabel)}${selBucket.isCurrent ? ' <span class="badge badge-ok" style="margin-left:4px;">Текущий</span>' : ''}
              </div>
              <span class="text-11 text-muted">${statsMatFilter === 'ALL' ? 'Все материалы' : esc(statsMatFilter)}</span>
            </div>

            <div class="period-balance-grid">
              <div class="period-balance-cell">
                <div class="text-11 text-muted">Списано</div>
                <div class="text-xs font-bold tabular" style="color:var(--brand);">${(selBucket.grams / 1000).toFixed(2)} кг</div>
                <div class="text-11 text-muted tabular">${fmtNum(selBucket.cost)} ₸</div>
              </div>
              <div class="period-balance-cell">
                <div class="text-11 text-muted">Пополнено</div>
                <div class="text-xs font-bold tabular" style="color:var(--sky);">+${(selBucket.inGrams / 1000).toFixed(2)} кг</div>
                <div class="text-11 text-muted tabular">${fmtNum(selBucket.inCost)} ₸</div>
              </div>
              <div class="period-balance-cell period-balance-net">
                <div class="text-11 text-muted">Баланс склада</div>
                <div class="text-xs font-bold tabular" style="${selBal.cls}">${selBal.text}</div>
                <div class="text-11 text-muted">${selBal.sub}</div>
              </div>
            </div>

            ${statsMatFilter === 'ALL' && selBucket.matList.length ? `
              <div class="stats-mat-row">
                ${selBucket.matList.map(m => `<span class="badge ${matBadgeClass(m.mat)}">${esc(m.mat)}: ${fmtNum(m.grams)} г (${m.pct}%)</span>`).join('')}
              </div>
            ` : ''}

            ${statsMatFilter === 'ALL' && (selBucket.hwQty > 0 || selBucket.hwCost > 0 || selBucket.inHwCost > 0) ? `
              <div class="text-11 text-muted" style="padding:6px 8px; border-radius:8px; background:var(--surface); border:1px solid var(--border);">
                🔩 <strong>Фурнитура (отдельно):</strong>
                ${selBucket.hwQty > 0 || selBucket.hwCost > 0 ? `списано ${fmtNum(selBucket.hwQty)} шт. (${fmtNum(selBucket.hwCost)} ₸)` : 'списаний нет'}
                ${selBucket.inHwCost > 0 ? ` · пополнено на ${fmtNum(selBucket.inHwCost)} ₸` : ''}
              </div>
            ` : ''}
            ${statsMatFilter === 'ALL' && (selBucket.partQty > 0 || selBucket.partCost > 0 || selBucket.inPartCost > 0) ? `
              <div class="text-11 text-muted" style="padding:6px 8px; border-radius:8px; background:var(--surface); border:1px solid var(--border);">
                🔧 <strong>Запчасти принтеров (отдельно):</strong>
                ${selBucket.partQty > 0 || selBucket.partCost > 0 ? `установлено ${fmtNum(selBucket.partQty)} шт. (${fmtNum(selBucket.partCost)} ₸)` : 'списаний нет'}
                ${selBucket.inPartCost > 0 ? ` · пополнено на ${fmtNum(selBucket.inPartCost)} ₸` : ''}
              </div>
            ` : ''}

            ${selBucket.items.length ? `
              <div style="display:flex; flex-direction:column; gap:5px;">
                <div class="text-11 text-muted font-bold">Какие цвета ушли за период:</div>
                ${selBucket.items.slice(0, 8).map(it => {
                  const pct = selBucket.grams > 0 ? Math.round((it.grams / selBucket.grams) * 100) : 0;
                  return `
                    <div class="period-item-row">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-15 min-w-0">
                          <span class="color-dot ${isTransparent(it) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(it.hex)};"></span>
                          <span class="font-bold truncate">${esc(it.color)}</span>
                          <span class="badge ${matBadgeClass(it.mat)}">${esc(it.mat)}</span>
                        </div>
                        <div class="text-right tabular shrink-0">
                          <strong>${fmtNum(it.grams)} г</strong>
                          <span class="text-11 text-muted"> · ${fmtNum(it.cost)} ₸ (${pct}%)</span>
                        </div>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" style="width:${pct}%; background:var(--brand);"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `<div class="text-11 text-muted">${selBucket.grams > 0 ? 'Общий расход учтён (по старым записям без привязки к цвету).' : 'За этот период списаний пластика не было.'}</div>`}
          </div>
        ` : ''}

        ${pa.hasAnyData ? `
          <div style="display:flex; flex-direction:column; gap:5px;">
            <div class="text-11 text-muted font-bold">Сводка по ${pMode === 'week' ? 'неделям' : 'месяцам'}:</div>
            ${[...pa.buckets].reverse().filter(b => b.isCurrent || b.grams > 0 || b.inGrams > 0 || b.hwCost > 0).slice(0, 6).map(b => {
              const isAct = selBucket && b.key === selBucket.key;
              return `
                <button type="button" data-stat-period="${esc(b.key)}" class="period-list-btn ${isAct ? 'active' : ''}">
                  <div class="min-w-0">
                    <div class="text-xs font-bold truncate">${esc(b.fullLabel)}</div>
                    <div class="text-11 text-muted tabular">
                      ${b.matList.length ? b.matList.map(m => `${m.mat} ${fmtNum(m.grams)}г`).join(' · ') : (b.inGrams > 0 ? 'Только пополнение склада' : 'Без расхода')}
                    </div>
                  </div>
                  <div class="text-right tabular shrink-0">
                    <div class="text-xs font-bold">${(b.grams / 1000).toFixed(2)} кг <span class="text-11 text-muted" style="font-weight:400;">· ${fmtNum(b.cost)} ₸</span></div>
                    ${b.inGrams > 0 ? `<div class="text-11" style="color:var(--sky);">+${(b.inGrams / 1000).toFixed(2)} кг приход</div>` : ''}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        ` : `<div class="text-xs text-muted">Дневная история копится автоматически после каждого взвешивания, списания или правки веса катушки.</div>`}
      </div>
    `;

    const listEl = document.getElementById('stockList');

    listEl.innerHTML = `
      <div class="stats-section">
        <div class="stats-kpi-grid">
          <div class="stats-kpi-card">
            <div class="text-11 text-muted">Всего израсходовано</div>
            <div class="stats-kpi-val">${(an.totalConsumed / 1000).toFixed(2)} кг</div>
            <div class="text-11 text-muted">${fmtNum(an.totalConsumed)} г (склад + архив)</div>
          </div>
          <div class="stats-kpi-card">
            <div class="text-11 text-muted">Сумма расхода</div>
            <div class="stats-kpi-val">${fmtNum(Math.round(an.totalCost))} ₸</div>
            <div class="text-11 text-muted">по ценам катушек</div>
          </div>
          <div class="stats-kpi-card">
            <div class="text-11 text-muted">Скорость расхода</div>
            <div class="stats-kpi-val">${an.totalGramsPerWeek > 0 ? fmtNum(an.totalGramsPerWeek) + ' г/нед' : '—'}</div>
            <div class="text-11 text-muted">${an.totalGramsPerWeek > 0 ? '~' + ((an.totalGramsPerWeek * 4.3) / 1000).toFixed(1) + ' кг/мес' : 'копится статистика'}</div>
          </div>
          <div class="stats-kpi-card">
            <div class="text-11 text-muted">Зафиксировано печатей</div>
            <div class="stats-kpi-val">${fmtNum(an.totalPrints)}</div>
            <div class="text-11 text-muted">в архиве: ${(state.archive || []).length} катуш.</div>
          </div>
        </div>

        ${periodCardHtml}

        <div class="card">
          <div class="text-sm font-bold mb-2">Расход по материалам (за всё время)</div>
          ${an.matBreakdown.length ? `
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${an.matBreakdown.map(m => `
                <div class="stats-bar-row">
                  <div class="flex items-center justify-between text-xs">
                    <span class="flex items-center gap-15"><span class="badge ${matBadgeClass(m.mat)}">${esc(m.mat)}</span> <strong>${(m.grams / 1000).toFixed(2)} кг</strong></span>
                    <span class="text-muted tabular">${m.pct}%</span>
                  </div>
                  <div class="progress-track progress-track-lg">
                    <div class="progress-fill" style="width:${m.pct}%; background:var(--brand);"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `<div class="text-xs text-muted">Пока нет данных о расходе — списывайте филамент после печатей, и статистика появится автоматически.</div>`}
        </div>

        <div class="card">
          <div class="text-sm font-bold mb-2">Топ филаментов по расходу</div>
          ${an.topGroups.length ? `
            <div style="display:flex; flex-direction:column; gap:7px;">
              ${an.topGroups.slice(0, 10).map(g => `
                <div class="flex items-center justify-between gap-2 text-xs" style="padding:6px 8px; border-radius:9px; background:var(--surface-2);">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="color-dot ${isTransparent(g) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(g.hex)};"></span>
                    <span class="font-bold truncate">${esc(g.color)}</span>
                    <span class="badge ${matBadgeClass(g.mat)}">${esc(g.mat)}</span>
                  </div>
                  <div class="text-right tabular shrink-0">
                    <strong>${fmtNum(g.totalConsumed)} г</strong>
                    <span class="text-11 text-muted">${g.gramsPerWeek > 0 ? ` · ${fmtNum(g.gramsPerWeek)} г/нед` : (g.totalConsumed >= 100 ? ` · стаж ${g.totalDays} дн. (<3 дн.)` : '')}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `<div class="text-xs text-muted">Данные появятся после первых списаний.</div>`}
        </div>

        <div class="card">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-sm font-bold">Рейтинг брендов (по архиву)</span>
            <span class="text-11 text-muted">${an.brandRatings.length ? an.brandRatings.length + ' бренд.' : ''}</span>
          </div>
          ${an.brandRatings.length ? `
            <div style="display:flex; flex-direction:column; gap:7px;">
              ${an.brandRatings.map((b, idx) => {
                const fullStars = Math.round(b.avgRating);
                const stars = '★'.repeat(fullStars) + '☆'.repeat(Math.max(0, 5 - fullStars));
                return `
                  <div class="flex items-center justify-between gap-2 text-xs" style="padding:7px 9px; border-radius:9px; background:var(--surface-2);">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-15">
                        <span class="text-11 text-muted font-bold">#${idx + 1}</span>
                        <span class="font-bold truncate">${esc(b.brand)}</span>
                        <span class="text-11 text-muted shrink-0">(${b.count} шт.)</span>
                      </div>
                      <div class="text-11 text-muted" style="margin-top:2px;">
                        ${b.mats.length ? esc(b.mats.join(', ')) + ' · ' : ''}~${fmtNum(b.avgPrice)} ₸ (${b.avgCpg.toFixed(2)} ₸/г) · ${(b.consumedGrams / 1000).toFixed(1)} кг
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <div class="arch-stars" title="Средняя оценка: ${b.avgRating}/5">${stars}</div>
                      <div class="text-11 font-bold tabular" style="color:#fbbf24;">${b.avgRating.toFixed(1)} / 5</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `<div class="text-xs text-muted">Оценивайте катушки при переносе в «Архив» — здесь автоматически соберётся рейтинг производителей по качеству и цене за грамм.</div>`}
        </div>
      </div>
    `;

    // Auto-scroll period chart so current (rightmost) or selected period is immediately visible on mobile
    const chartScroll = listEl.querySelector('.period-chart-scroll');
    if (chartScroll) {
      const actCol = chartScroll.querySelector('.period-bar-col.active');
      if (actCol && selBucket && !selBucket.isCurrent) {
        const targetLeft = actCol.offsetLeft - (chartScroll.clientWidth / 2) + (actCol.offsetWidth / 2);
        chartScroll.scrollLeft = Math.max(0, targetLeft);
      } else {
        chartScroll.scrollLeft = chartScroll.scrollWidth;
      }
    }
  }

  function renderStock() {
    const isFil = stockMode === 'filament';
    const isHw = stockMode === 'hardware';
    const isArch = stockMode === 'archive';
    const isStats = stockMode === 'stats';
    const hwDefCount = getHwDeficits().length;

    document.getElementById('stockTabFil').classList.toggle('active', isFil);
    document.getElementById('stockTabHw').classList.toggle('active', isHw);
    document.getElementById('stockTabArch').classList.toggle('active', isArch);
    document.getElementById('stockTabStats').classList.toggle('active', isStats);
    document.getElementById('stockFilCount').textContent = `(${state.spools.length})`;
    document.getElementById('stockHwCount').textContent = `(${state.hardware.length})`;
    document.getElementById('stockArchCount').textContent = `(${(state.archive || []).length})`;
    document.getElementById('stockHwLowDot').classList.toggle('hidden', hwDefCount === 0);
    document.getElementById('addSpoolBtn').classList.toggle('hidden', !isFil);
    document.getElementById('addHwBtn').classList.toggle('hidden', !isHw);
    document.getElementById('stockSearchRow').classList.toggle('hidden', isStats);
    document.getElementById('stockFilFilters').classList.toggle('hidden', !isFil);
    document.getElementById('stockHwFilters').classList.toggle('hidden', !isHw);
    document.getElementById('stockArchFilters').classList.toggle('hidden', !isArch);
    document.getElementById('stockSearch').placeholder = isHw
      ? 'Поиск фурнитуры, площадки, заметки...'
      : (isArch ? 'Поиск бренда, цвета, отзыва в архиве...' : 'Поиск цвета, бренда, ID, заметки...');

    if (isStats) {
      renderStatisticsStock();
      return;
    }

    syncStockSortOptions();

    if (isHw) {
      renderHardwareStock();
      return;
    }
    if (isArch) {
      renderArchiveStock();
      return;
    }

    document.querySelectorAll('.mat-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.mat === stockFilterMat);
    });
    document.getElementById('filterMin300').classList.toggle('active-emerald', stockFilterMin300);
    document.getElementById('filterLowOnly').classList.toggle('active-rose', stockFilterLow);
    document.getElementById('filterStaleOnly').classList.toggle('active-amber', stockFilterStale);

    const stats = buildInventoryStats();
    const q = stockSearchQuery.trim().toLowerCase();
    let filtered = state.spools.filter(s => {
      if (stockFilterMat !== 'ALL' && s.mat !== stockFilterMat) return false;
      if (stockFilterMin300 && spoolAvail(s) < 300) return false;
      if (stockFilterLow && getSpoolStatus(s, stats).code !== 'low') return false;
      if (stockFilterStale && !isStaleSpool(s)) return false;
      if (q) {
        const hay = `${s.id} ${s.mat} ${s.finish} ${s.color} ${s.brand} ${s.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sortMode = uiPrefs.stockSortFil || 'default';
    if (sortMode !== 'default') {
      filtered = [...filtered].sort((a, b) => {
        if (sortMode === 'net-asc') return (Number(a.net) || 0) - (Number(b.net) || 0);
        if (sortMode === 'net-desc') return (Number(b.net) || 0) - (Number(a.net) || 0);
        if (sortMode === 'price-asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
        if (sortMode === 'price-desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
        if (sortMode === 'alpha') return String(a.color || '').localeCompare(String(b.color || ''), 'ru');
        if (sortMode === 'stale') return (daysSince(b.lastUsed) ?? -1) - (daysSince(a.lastUsed) ?? -1);
        return 0;
      });
    }

    const listEl = document.getElementById('stockList');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Ничего не найдено по выбранным фильтрам</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(s => {
      const pct = Math.max(0, Math.min(100, Math.round((s.net / (s.initial || 1000)) * 100)));
      const st = getSpoolStatus(s, stats);
      const barColor = st.code === 'low' ? 'var(--rose)' : (pct < 40 ? 'var(--amber)' : 'var(--emerald)');
      const perGram = spoolCostPerGram(s).toFixed(2);
      const dryWarn = needsDrying(s);
      const calib = [s.flow ? `Flow ${s.flow}` : '', s.kFactor ? `K ${s.kFactor}` : ''].filter(Boolean).join(' · ');
      const spStat = getSpoolStats(s);
      const statTextParts = [];
      if (spStat.consumed > 0) statTextParts.push(`Списано ${fmtNum(spStat.consumed)} г`);
      if (spStat.prints > 0) statTextParts.push(`${spStat.prints} печ.`);
      if (spStat.gramsPerDay > 0) statTextParts.push(`~${spStat.gramsPerDay} г/д`);

      return `
        <div class="card">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <div class="swatch-box ${isTransparent(s) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(s.hex)};"></div>
              <div class="min-w-0">
                <div class="flex items-center gap-15">
                  <span class="text-11 text-muted font-bold">${esc(s.id)}</span>
                  <span class="text-sm font-bold truncate">${esc(s.color)}</span>
                </div>
                <div class="text-11 text-muted truncate">${esc(s.mat)} ${esc(s.finish)} · ${esc(s.brand)} · ${fmtNum(s.price)} ₸ (${perGram} ₸/г)</div>
              </div>
            </div>
            <div class="flex gap-1 shrink-0" style="flex-wrap:wrap; justify-content:flex-end;">
              <span class="badge badge-pill ${st.badge}">${esc(st.label)}</span>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-bold tabular">${fmtNum(s.net)} г <span class="text-11 text-muted" style="font-weight:400;">/ ${fmtNum(s.initial)} г (${pct}%)</span></span>
              <span class="text-11 text-muted">Порог ${s.min} г</span>
            </div>
            <div class="progress-track progress-track-lg">
              <div class="progress-fill" style="width:${pct}%; background:${barColor};"></div>
            </div>
          </div>

          ${statTextParts.length ? `
            <div class="spool-stat-line">
              <span>📊 ${esc(statTextParts.join(' · '))}</span>
              ${spStat.estDaysLeft !== null ? `<span>~${spStat.estDaysLeft} дн.</span>` : ''}
            </div>
          ` : ''}

          ${(s.reserved > 0 || isStaleSpool(s) || calib || dryWarn || s.note) ? `
            <div class="flex items-center gap-15 text-11 text-muted" style="flex-wrap:wrap;">
              ${s.reserved > 0 ? `<span class="badge ${s.reserved > s.net ? 'badge-low' : 'badge-reserve'}">Резерв ${fmtNum(s.reserved)} г · ${spoolAvail(s) < 0 ? 'нехватка ' + fmtNum(Math.abs(spoolAvail(s))) + ' г' : 'своб. ' + fmtNum(spoolAvail(s)) + ' г'}</span>` : ''}
              ${isStaleSpool(s) ? `<span class="badge badge-stale">Без движения ${daysSince(s.lastUsed)} дн.</span>` : ''}
              ${dryWarn ? `<span class="badge badge-dry">Сушка: ${s.lastDried ? esc(s.lastDried) : 'не отмечена'}</span>` : ''}
              ${calib ? `<span>${esc(calib)}</span>` : ''}
              ${s.note ? `<span class="truncate">${esc(s.note)}</span>` : ''}
            </div>
          ` : ''}

          <div class="flex items-center gap-2">
            <button type="button" data-action="deduct" data-id="${esc(s.id)}" class="btn btn-sm btn-soft flex-1">− Списать</button>
            <button type="button" data-action="weigh" data-id="${esc(s.id)}" class="btn btn-sm btn-soft flex-1">⚖ Весы</button>
            <button type="button" data-action="edit" data-id="${esc(s.id)}" class="btn btn-sm btn-outline" title="Редактировать" aria-label="Редактировать">✎</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderHardwareStock() {
    document.getElementById('hwFilterAll').classList.toggle('active', !hwFilterLow);
    document.getElementById('hwFilterLow').classList.toggle('active-rose', hwFilterLow);

    const q = stockSearchQuery.trim().toLowerCase();
    let filtered = state.hardware.filter(h => {
      if (hwFilterLow && getHwStatus(h).code !== 'low') return false;
      if (q) {
        const hay = `${h.id} ${h.name} ${h.platform} ${h.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sortMode = uiPrefs.stockSortHw || 'default';
    if (sortMode !== 'default') {
      filtered = [...filtered].sort((a, b) => {
        if (sortMode === 'qty-asc') return (Number(a.qty) || 0) - (Number(b.qty) || 0);
        if (sortMode === 'qty-desc') return (Number(b.qty) || 0) - (Number(a.qty) || 0);
        if (sortMode === 'price-asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
        if (sortMode === 'price-desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
        if (sortMode === 'alpha') return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
        return 0;
      });
    }

    const listEl = document.getElementById('stockList');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${hwFilterLow ? 'Дефицита фурнитуры нет' : 'Фурнитура не найдена'}</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(h => {
      const st = getHwStatus(h);
      const pct = h.min > 0 ? Math.max(0, Math.min(100, Math.round((h.qty / (h.min * 2)) * 100))) : 100;
      const barColor = st.code === 'low' ? 'var(--rose)' : (h.qty <= h.min * 1.3 ? 'var(--amber)' : 'var(--emerald)');
      return `
        <div class="card ${st.code === 'low' ? 'card-deficit' : ''}">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <div class="hw-icon-box" aria-hidden="true">🔩</div>
              <div class="min-w-0">
                <div class="flex items-center gap-15">
                  <span class="text-11 text-muted font-bold">${esc(h.id)}</span>
                  <span class="text-sm font-bold truncate">${esc(h.name)}</span>
                </div>
                <div class="text-11 text-muted truncate">${fmtNum(h.price)} ₸/шт · ${esc(h.platform || 'Pinduoduo')}</div>
              </div>
            </div>
            <span class="badge badge-pill ${st.badge} shrink-0">${esc(st.label)}</span>
          </div>

          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-bold tabular">${fmtNum(h.qty)} шт. <span class="text-11 text-muted" style="font-weight:400;">(${fmtNum(h.qty * h.price)} ₸)</span></span>
              <span class="text-11 text-muted">Порог ${h.min} шт.</span>
            </div>
            <div class="progress-track progress-track-lg">
              <div class="progress-fill" style="width:${pct}%; background:${barColor};"></div>
            </div>
          </div>

          ${h.note ? `<div class="text-11 text-muted truncate">${esc(h.note)}</div>` : ''}

          <div class="flex items-center gap-15">
            <button type="button" data-action="hw-dec1" data-id="${esc(h.id)}" class="btn btn-sm btn-soft" style="min-width:44px;">−1</button>
            <button type="button" data-action="hw-dec5" data-id="${esc(h.id)}" class="btn btn-sm btn-soft" style="min-width:44px;">−5</button>
            <button type="button" data-action="hw-restock" data-id="${esc(h.id)}" class="btn btn-sm btn-emerald flex-1">+ Пополнить</button>
            <button type="button" data-action="hw-edit" data-id="${esc(h.id)}" class="btn btn-sm btn-outline" title="Редактировать" aria-label="Редактировать">✎</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderBuyCard(b) {
    const isHw = b.kind === 'hardware';
    const isPart = b.kind === 'part';
    const prioBadge = b.priority === 'high'
      ? '<span class="badge badge-pill badge-low">Срочно</span>'
      : '<span class="badge badge-pill badge-pla">По плану</span>';
    const iconHtml = isPart
      ? `<div class="part-icon-box" aria-hidden="true">🔧</div>`
      : (isHw
        ? `<div class="hw-icon-box" aria-hidden="true">🔩</div>`
        : `<div class="swatch-box ${isTransparent(b) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(b.hex)};"></div>`);
    const titleHtml = (isHw || isPart) ? esc(b.name || b.color) : esc(b.color);
    const subHtml = isPart
      ? `Запчасть${b.compat ? ' · ' + esc(b.compat) : ''}`
      : (isHw
        ? `Фурнитура${b.brand ? ' · ' + esc(b.brand) : ''}`
        : `${esc(b.mat)} ${esc(b.finish)} · ${esc(b.brand)}`);
    return `
      <div class="card">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            ${iconHtml}
            <div class="min-w-0">
              <div class="text-sm font-bold truncate">${titleHtml}</div>
              <div class="text-11 text-muted truncate">${subHtml}</div>
            </div>
          </div>
          <div class="flex gap-1 shrink-0">
            ${isPart ? '<span class="badge badge-pill badge-part">Запчасть</span>' : (isHw ? '<span class="badge badge-pill badge-hw">Фурнитура</span>' : '')}
            ${prioBadge}
          </div>
        </div>
        <div class="flex items-center justify-between text-xs tabular gap-2">
          <span>${b.qty} шт. × ${fmtNum(b.price)} ₸ = <strong>${fmtNum(b.qty * b.price)} ₸</strong></span>
          <span class="badge badge-other">${esc(b.platform || 'Pinduoduo')}</span>
        </div>
        ${b.note ? `<div class="text-11 text-muted">${esc(b.note)}</div>` : ''}
        ${b.cnQuery ? `<button type="button" data-action="copy-cn" data-query="${esc(b.cnQuery)}" class="btn btn-sm btn-soft transit-track-row truncate" title="Скопировать CN-запрос">🔍 CN: ${esc(b.cnQuery)}</button>` : ''}
        <div class="transit-actions-row">
          <button type="button" data-action="del-buy" data-id="${esc(b.id)}" class="btn btn-sm btn-outline transit-icon-btn" style="color:var(--rose);" title="Удалить" aria-label="Удалить">✕</button>
          <button type="button" data-action="edit-buy" data-id="${esc(b.id)}" class="btn btn-sm btn-outline transit-icon-btn" title="Редактировать" aria-label="Редактировать">✎</button>
          <button type="button" data-action="order-buy" data-id="${esc(b.id)}" class="btn btn-sm btn-brand transit-receive-btn">Заказал → В пути</button>
        </div>
      </div>
    `;
  }

  function renderBuy() {
    const dismissedSet = new Set(state.dismissedDeficits || []);
    const allDeficits = getDeficitGroups();
    const allHwDeficits = getHwDeficits();
    const allPartDeficits = getPartDeficits();
    const deficits = allDeficits.filter(g => !dismissedSet.has(g.key));
    const hwDeficits = allHwDeficits.filter(h => !dismissedSet.has('hw:' + h.id));
    const partDeficits = allPartDeficits.filter(p => !dismissedSet.has('part:' + p.id));

    const an = computeConsumptionAnalytics();
    const recByKey = new Map(an.recommendations.map(r => [r.key, r]));
    const inBuyKeys = new Set(state.toBuy.filter(b => !isNonFilamentKind(b.kind)).map(b => normKey(b.mat, b.finish, b.color)));
    const allDeficitKeys = new Set(allDeficits.map(g => g.key));

    // Exclude items already in manual cart or in red deficit block (no duplicates)
    const eligibleForecasts = an.recommendations.filter(r => !inBuyKeys.has(r.key) && !allDeficitKeys.has(r.key));
    const forecastRecs = eligibleForecasts.filter(r => !dismissedSet.has('fc:' + r.key) && !dismissedSet.has(r.key));
    const hiddenForecastCount = eligibleForecasts.length - forecastRecs.length;
    const hiddenCount = (allDeficits.length - deficits.length) + (allHwDeficits.length - hwDeficits.length) + (allPartDeficits.length - partDeficits.length) + hiddenForecastCount;

    const autoBlock = document.getElementById('autoDeficitBlock');
    const autoList = document.getElementById('autoDeficitList');
    autoBlock.classList.toggle('hidden', deficits.length === 0 && hwDeficits.length === 0 && partDeficits.length === 0);

    const dismissedBar = document.getElementById('dismissedDeficitsBar');
    const restoreBtn = document.getElementById('restoreDeficitsBtn');
    if (dismissedBar && restoreBtn) {
      dismissedBar.classList.toggle('hidden', hiddenCount === 0);
      restoreBtn.textContent = `Показать скрытые уведомления (${hiddenCount})`;
    }

    const filDefHtml = deficits.map(g => {
      const s = g.rep;
      const fc = recByKey.get(g.key);
      let statusLine = '';
      if (g.totalAvail < 0) {
        statusLine = `Нехватка ${fmtNum(Math.abs(g.totalAvail))} г под резерв (ост. ${fmtNum(g.totalNet)} г, рез. ${fmtNum(g.totalRes)} г)`;
      } else if (g.totalRes > 0) {
        statusLine = `Свободно ${fmtNum(g.totalAvail)} г из ${fmtNum(g.totalNet)} г · порог ${fmtNum(g.minNeed)} г`;
      } else {
        statusLine = `Остаток ${fmtNum(g.totalNet)} г · порог ${fmtNum(g.minNeed)} г`;
      }
      let forecastHint = '';
      if (fc) {
        const qtyTag = fc.recommendedQty > 1 ? ` · рек. ×${fc.recommendedQty} шт.` : '';
        if (fc.lowDataFallback) {
          forecastHint = `Расход ${fmtNum(fc.totalConsumed)} г · ходовой${qtyTag}`;
        } else if (fc.gramsPerWeek > 0) {
          forecastHint = `~${fmtNum(fc.gramsPerWeek)} г/нед${fc.rateWindowDays ? ` (${fc.rateWindowDays} дн.)` : ''}${fc.estDaysLeft !== null ? ` · хватит ~${fc.estDaysLeft} дн.` : ''}${qtyTag}`;
        }
      }
      const orderQtyLabel = fc && fc.recommendedQty > 1 ? `Заказал ×${fc.recommendedQty}` : 'Заказал';
      return `
        <div class="card card-deficit deficit-card-layout">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <div class="swatch-box ${isTransparent(s) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(s.hex)};"></div>
            <div class="min-w-0">
              <div class="text-sm font-bold truncate">${esc(s.color)} (${esc(s.mat)} ${esc(s.finish)})</div>
              <div class="text-xs" style="color:var(--rose);">${statusLine}</div>
              ${forecastHint ? `<div class="text-11 text-muted" style="margin-top:2px;">${esc(forecastHint)}</div>` : ''}
            </div>
          </div>
          <div class="deficit-card-actions">
            <button type="button" data-action="order-from-stock" data-id="${esc(s.id)}" class="btn btn-sm btn-rose shrink-0">${orderQtyLabel}</button>
            <button type="button" data-action="dismiss-deficit" data-key="${esc(g.key)}" class="btn btn-sm btn-outline" title="Закрыть уведомление" style="min-width:34px; padding:0;">✕</button>
          </div>
        </div>
      `;
    }).join('');

    const hwDefHtml = hwDeficits.map(h => `
      <div class="card card-deficit deficit-card-layout">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div class="hw-icon-box" aria-hidden="true">🔩</div>
          <div class="min-w-0">
            <div class="flex items-center gap-15">
              <span class="badge badge-hw">Фурнитура</span>
              <span class="text-sm font-bold truncate">${esc(h.name)}</span>
            </div>
            <div class="text-xs" style="color:var(--rose);">Остаток ${fmtNum(h.qty)} шт. · порог ${fmtNum(h.min)} шт.</div>
          </div>
        </div>
        <div class="deficit-card-actions">
          <button type="button" data-action="order-from-hw" data-id="${esc(h.id)}" class="btn btn-sm btn-rose shrink-0">Заказал</button>
          <button type="button" data-action="dismiss-deficit" data-key="hw:${esc(h.id)}" class="btn btn-sm btn-outline" title="Закрыть уведомление" style="min-width:34px; padding:0;">✕</button>
        </div>
      </div>
    `).join('');

    const partDefHtml = partDeficits.map(p => `
      <div class="card card-deficit deficit-card-layout">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div class="part-icon-box" aria-hidden="true">🔧</div>
          <div class="min-w-0">
            <div class="flex items-center gap-15">
              <span class="badge badge-part">Запчасть</span>
              <span class="text-sm font-bold truncate">${esc(p.name)}</span>
            </div>
            <div class="text-xs" style="color:var(--rose);">Остаток ${fmtNum(p.qty)} шт. · порог ${fmtNum(p.min)} шт.${p.compat ? ' · ' + esc(p.compat) : ''}</div>
          </div>
        </div>
        <div class="deficit-card-actions">
          <button type="button" data-action="order-from-part" data-id="${esc(p.id)}" class="btn btn-sm btn-rose shrink-0">Заказал</button>
          <button type="button" data-action="dismiss-deficit" data-key="part:${esc(p.id)}" class="btn btn-sm btn-outline" title="Закрыть уведомление" style="min-width:34px; padding:0;">✕</button>
        </div>
      </div>
    `).join('');

    autoList.innerHTML = filDefHtml + hwDefHtml + partDefHtml;

    // Forecast recommendations based on consumption stats (unified in Buy tab)
    const forecastBlock = document.getElementById('buyForecastBlock');
    const forecastList = document.getElementById('buyForecastList');
    const forecastSub = document.getElementById('buyForecastSub');
    if (forecastBlock && forecastList) {
      if (forecastSub) {
        forecastSub.textContent = `Доставка Pinduoduo · прогноз ≤ ${an.leadDays} дн. (база от 3 дн.)`;
      }
      document.querySelectorAll('#buyForecastBlock .lead-days-btn').forEach(b => {
        b.classList.toggle('active', Number(b.dataset.leadDays) === an.leadDays);
      });
      forecastBlock.classList.toggle('hidden', forecastRecs.length === 0);
      forecastList.innerHTML = forecastRecs.map(r => {
        const isUrgent = r.estDaysLeft !== null && r.estDaysLeft <= 7;
        const recQty = Math.max(1, Number(r.recommendedQty) || 1);
        const totalEstPrice = (Number(r.suggestedPrice) || 0) * recQty;
        return `
          <div class="card ${isUrgent ? 'forecast-urgent' : 'forecast-warn'}">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0 flex-1">
                <div class="swatch-box ${isTransparent(r) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(r.hex)};"></div>
                <div class="min-w-0">
                  <div class="flex items-center gap-15">
                    <span class="text-sm font-bold truncate">${esc(r.color)} (${esc(r.mat)} ${esc(r.finish)})</span>
                    ${recQty > 1 ? `<span class="qty-rec-pill" title="Рекомендуемое количество на ${an.leadDays} дн.">×${recQty} шт.</span>` : ''}
                  </div>
                  <div class="text-11 text-muted">
                    ${r.lowDataFallback
                      ? `Расход ${fmtNum(r.totalConsumed)} г (стаж ${r.totalDays} дн.) · Ост. ${fmtNum(r.currentNet)} г${r.transitGrams > 0 ? ` (+${fmtNum(r.transitGrams)} г в пути)` : ''} · <strong style="color:var(--amber);">ходовой — стоит пополнить</strong>`
                      : `~${fmtNum(r.gramsPerWeek)} г/нед${r.rateWindowDays ? ` (${r.rateWindowDays} дн.)` : ''} · Ост. ${fmtNum(r.currentNet)} г${r.transitGrams > 0 ? ` (+${fmtNum(r.transitGrams)} г в пути)` : ''} · <strong style="color:${isUrgent ? 'var(--rose)' : 'var(--amber)'};">${r.estDaysLeft !== null ? `хватит ~${r.estDaysLeft} дн.` : 'запас на исходе'}</strong>`
                    }
                  </div>
                  <div class="text-11 text-muted">
                    Ориентир: <strong>${recQty > 1 ? `${recQty} шт. × ${fmtNum(r.suggestedPrice)} = ${fmtNum(totalEstPrice)} ₸` : `${fmtNum(r.suggestedPrice)} ₸`}</strong>${r.priceReason ? ' (' + esc(r.priceReason) + ')' : ''}
                  </div>
                </div>
              </div>
              <button type="button" data-action="dismiss-forecast" data-key="${esc(r.key)}" class="btn btn-xs btn-outline shrink-0" title="Скрыть рекомендацию" style="min-width:32px; padding:0;">✕</button>
            </div>
            <div class="flex items-center gap-15">
              <button type="button" data-action="stat-to-buy" data-key="${esc(r.key)}" class="btn btn-xs btn-brand flex-1">+ В план${recQty > 1 ? ` (×${recQty})` : ''}</button>
              <button type="button" data-action="stat-order" data-key="${esc(r.key)}" class="btn btn-xs btn-sky flex-1">Заказать${recQty > 1 ? ` ×${recQty}` : ''}</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // Platform filter chips
    const platforms = Array.from(new Set(state.toBuy.map(b => b.platform || 'Pinduoduo')));
    if (buyFilterPlatform !== 'ALL' && !platforms.includes(buyFilterPlatform)) {
      buyFilterPlatform = 'ALL';
    }
    const chipsEl = document.getElementById('buyPlatformChips');
    chipsEl.innerHTML = [
      `<button type="button" data-buy-plat="ALL" class="chip ${buyFilterPlatform === 'ALL' ? 'active' : ''}">Все (${state.toBuy.length})</button>`,
      ...platforms.map(p => {
        const cnt = state.toBuy.filter(b => (b.platform || 'Pinduoduo') === p).length;
        return `<button type="button" data-buy-plat="${esc(p)}" class="chip ${buyFilterPlatform === p ? 'active' : ''}">${esc(p)} (${cnt})</button>`;
      })
    ].join('');

    const visibleBuy = buyFilterPlatform === 'ALL'
      ? state.toBuy
      : state.toBuy.filter(b => (b.platform || 'Pinduoduo') === buyFilterPlatform);

    const budget = visibleBuy.reduce((sum, b) => sum + (Number(b.price) || 0) * (Number(b.qty) || 1), 0);
    document.getElementById('buyTotalBudget').textContent = `Итого: ${fmtNum(budget)} ₸`;

    const manEl = document.getElementById('manualBuyList');
    if (!visibleBuy.length) {
      manEl.innerHTML = `<div class="empty-state">Плановая корзина пуста</div>`;
      return;
    }

    if (buyFilterPlatform === 'ALL' && platforms.length > 1) {
      manEl.innerHTML = platforms.map(p => {
        const items = visibleBuy.filter(b => (b.platform || 'Pinduoduo') === p);
        const subTotal = items.reduce((s, b) => s + (Number(b.price) || 0) * (Number(b.qty) || 1), 0);
        return `
          <div class="platform-group">
            <div class="platform-head">
              <span>${esc(p)} (${items.length} поз.)</span>
              <span class="tabular">${fmtNum(subTotal)} ₸</span>
            </div>
            <div class="cards-grid">${items.map(renderBuyCard).join('')}</div>
          </div>
        `;
      }).join('');
    } else {
      manEl.innerHTML = `<div class="cards-grid">${visibleBuy.map(renderBuyCard).join('')}</div>`;
    }
  }

  function getTransitWaveInfo(etaIso) {
    const d = getDaysUntilEta(etaIso);
    if (d === null) return { id: 'nodate', cls: 'is-later', ring: 'tr-ring-later', label: 'Без даты', shortLabel: 'Без даты', order: 4 };
    if (d < 0) return { id: 'late', cls: 'is-late', ring: 'tr-ring-late', label: '⚠ Просрочено', shortLabel: '⚠ Просрочено', order: 0 };
    if (d <= 3) return { id: 'soon', cls: 'is-soon', ring: 'tr-ring-soon', label: '🔥 Скоро · 0–3 дн.', shortLabel: '🔥 0–3 дн.', order: 1 };
    if (d <= 10) return { id: 'week', cls: 'is-week', ring: 'tr-ring-week', label: '📅 4–10 дн.', shortLabel: '📅 4–10 дн.', order: 2 };
    return { id: 'later', cls: 'is-later', ring: 'tr-ring-later', label: '⏳ Позже · 11+ дн.', shortLabel: '⏳ 11+ дн.', order: 3 };
  }

  function openTransitQuickModal(transitId) {
    const t = state.transit.find(x => x.id === transitId);
    if (!t) return;
    const isHw = t.kind === 'hardware';
    const isPart = t.kind === 'part';
    const isNonFil = isHw || isPart;
    const wave = getTransitWaveInfo(t.eta);
    const etaCd = formatEtaCountdown(t.eta);
    const totalPrice = (Number(t.qty) || 1) * (Number(t.price) || 0);
    const totalGrams = isNonFil ? 0 : (Number(t.qty) || 1) * (Number(t.gramsPerRoll) || 1000);
    const leftIcon = isPart
      ? `<div class="part-icon-box" aria-hidden="true">🔧</div>`
      : (isHw
        ? `<div class="hw-icon-box" aria-hidden="true">🔩</div>`
        : `<div class="swatch-box ${isTransparent(t) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(t.hex, '#38bdf8')};"></div>`);
    const titleMain = isNonFil ? (t.name || t.color || (isPart ? 'Запчасть' : 'Фурнитура')) : (t.color || 'Филамент');
    const subLine = isPart
      ? `Запчасть${t.compat ? ' · ' + t.compat : ''} · ${t.platform || 'Pinduoduo'}`
      : (isHw
        ? `Фурнитура · ${t.platform || 'Pinduoduo'}`
        : `${t.mat} ${t.finish} · ${t.brand || 'Pinduoduo'} · ${t.platform || 'Pinduoduo'}`);

    openModal({
      title: `В пути · ${esc(titleMain)}`,
      bodyHtml: `
        <div style="display:flex; flex-direction:column; gap:10px;">
          <div class="flex items-center justify-between gap-2" style="padding:10px; border-radius:12px; background:var(--surface-2);">
            <div class="flex items-center gap-2 min-w-0">
              ${leftIcon}
              <div class="min-w-0">
                <div class="text-sm font-bold truncate">${esc(titleMain)} × ${t.qty} шт.</div>
                <div class="text-11 text-muted truncate">${esc(subLine)}</div>
              </div>
            </div>
            <span class="tr-row-eta ${wave.cls}">${esc(etaCd || (t.eta ? 'до ' + t.eta : 'Без ETA'))}</span>
          </div>

          <div class="tr-quick-metrics">
            <div class="tr-quick-metric">
              <div class="text-11 text-muted">${isNonFil ? 'Количество' : 'Вес'}</div>
              <div class="text-xs font-bold tabular">${isNonFil ? `${fmtNum(t.qty)} шт.` : `${fmtNum(totalGrams)} г`}</div>
              <div class="text-11 text-muted tabular">${isPart ? 'запчасть' : (isHw ? 'фурнитура' : `${t.qty} × ${fmtNum(t.gramsPerRoll || 1000)} г`)}</div>
            </div>
            <div class="tr-quick-metric">
              <div class="text-11 text-muted">Сумма</div>
              <div class="text-xs font-bold tabular">${fmtNum(totalPrice)} ₸</div>
              <div class="text-11 text-muted tabular">${fmtNum(t.price)} ₸/шт</div>
            </div>
            <div class="tr-quick-metric">
              <div class="text-11 text-muted">Прибытие</div>
              <div class="text-xs font-bold tabular">${esc(t.eta || 'Не указано')}</div>
              <div class="text-11 text-muted tabular">заказ ${esc(t.date || '—')}</div>
            </div>
          </div>

          ${t.note ? `<div class="text-xs text-muted" style="padding:8px 10px; border-radius:10px; background:var(--surface-2);">Примечание: ${esc(t.note)}</div>` : ''}

          ${t.track ? `
            <button id="tqCopyTrackBtn" type="button" class="btn btn-sm btn-soft transit-track-row truncate" title="Скопировать трек-номер">
              📦 ${esc(t.track)} <span class="text-11 text-muted" style="margin-left:auto;">копировать</span>
            </button>
          ` : ''}
        </div>
      `,
      footHtml: `
        <button id="tqDelBtn" type="button" class="btn btn-sm btn-outline transit-icon-btn" style="color:var(--rose);" title="Удалить заказ" aria-label="Удалить заказ">✕</button>
        <button id="tqEditBtn" type="button" class="btn btn-sm btn-outline">✎ Изменить</button>
        <button id="tqReceiveBtn" type="button" class="btn btn-sm btn-emerald flex-1">✓ Принять на склад</button>
      `
    });

    const copyBtn = document.getElementById('tqCopyTrackBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => copyText(t.track, `Трек скопирован: ${t.track}`));
    }
    document.getElementById('tqEditBtn').addEventListener('click', () => openOrderToTransitModal(t, null, t.id));
    document.getElementById('tqReceiveBtn').addEventListener('click', () => openReceiveModal(t.id));
    document.getElementById('tqDelBtn').addEventListener('click', () => {
      const label = isNonFil ? t.name : t.color;
      openConfirmModal('Удалить заказ в пути?', `Удалить доставку «${label} × ${t.qty} шт.»?`, 'Удалить', () => {
        pushUndoSnapshot();
        state.transit = state.transit.filter(x => x.id !== t.id);
        saveState();
        renderActiveView();
        showToast('Заказ удалён', true);
      });
    });
  }

  function renderTransit() {
    const mode = uiPrefs.transitMode === 'list' ? 'list' : 'grid';
    const modeGridBtn = document.getElementById('transitModeGrid');
    const modeListBtn = document.getElementById('transitModeList');
    if (modeGridBtn) modeGridBtn.classList.toggle('active', mode === 'grid');
    if (modeListBtn) modeListBtn.classList.toggle('active', mode === 'list');

    const counts = {
      ALL: state.transit.length,
      PLA: state.transit.filter(t => !isNonFilamentKind(t.kind) && t.mat === 'PLA').length,
      PETG: state.transit.filter(t => !isNonFilamentKind(t.kind) && t.mat === 'PETG').length,
      TPU: state.transit.filter(t => !isNonFilamentKind(t.kind) && t.mat === 'TPU').length,
      HW: state.transit.filter(t => t.kind === 'hardware').length,
      PART: state.transit.filter(t => t.kind === 'part').length
    };
    document.querySelectorAll('.tr-mat-chip').forEach(c => {
      const m = c.dataset.trMat;
      const label = m === 'ALL' ? 'Все' : (m === 'HW' ? 'Фурнитура' : (m === 'PART' ? 'Запчасти' : m));
      c.textContent = `${label} ${counts[m] ?? 0}`;
      c.classList.toggle('active', m === transitFilterMat);
    });

    const sortSel = document.getElementById('transitSortSelect');
    const sortMode = uiPrefs.transitSort || 'eta-asc';
    if (sortSel) sortSel.value = sortMode;

    const searchBtn = document.getElementById('transitSearchBtn');
    if (searchBtn) searchBtn.classList.toggle('active', Boolean(transitSearch));

    // Step 1: filter by material & search query
    const q = transitSearch.trim().toLowerCase();
    const baseList = state.transit.filter(t => {
      if (transitFilterMat === 'HW') {
        if (t.kind !== 'hardware') return false;
      } else if (transitFilterMat === 'PART') {
        if (t.kind !== 'part') return false;
      } else if (transitFilterMat !== 'ALL') {
        if (isNonFilamentKind(t.kind) || t.mat !== transitFilterMat) return false;
      }
      if (q) {
        const hay = `${t.color || ''} ${t.name || ''} ${t.mat || ''} ${t.finish || ''} ${t.brand || ''} ${t.track || ''} ${t.platform || ''} ${t.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Step 2: build Arrival-Wave quick summary chips
    const waveCounts = { late: 0, soon: 0, week: 0, later: 0, nodate: 0 };
    baseList.forEach(t => {
      const w = getTransitWaveInfo(t.eta);
      waveCounts[w.id] = (waveCounts[w.id] || 0) + 1;
    });
    if (transitFilterWave !== 'ALL' && !waveCounts[transitFilterWave]) {
      transitFilterWave = 'ALL';
    }
    const waveBar = document.getElementById('transitWaveBar');
    if (waveBar) {
      const waveDefs = [
        { id: 'late', label: '⚠ Просрочено', cls: 'is-late' },
        { id: 'soon', label: '🔥 0–3 дн.', cls: 'is-soon' },
        { id: 'week', label: '📅 4–10 дн.', cls: 'is-week' },
        { id: 'later', label: '⏳ 11+ дн.', cls: '' },
        { id: 'nodate', label: 'Без даты', cls: '' }
      ].filter(w => waveCounts[w.id] > 0);
      if (waveDefs.length >= 2) {
        waveBar.classList.remove('hidden');
        waveBar.innerHTML = [
          `<button type="button" data-tr-wave="ALL" class="tr-wave-chip ${transitFilterWave === 'ALL' ? 'active' : ''}">Все сроки · ${baseList.length}</button>`,
          ...waveDefs.map(w => `
            <button type="button" data-tr-wave="${w.id}" class="tr-wave-chip ${w.cls} ${transitFilterWave === w.id ? 'active' : ''}">${w.label} · ${waveCounts[w.id]}</button>
          `)
        ].join('');
      } else {
        waveBar.classList.add('hidden');
        waveBar.innerHTML = '';
      }
    }

    // Step 3: apply wave filter
    let list = transitFilterWave === 'ALL'
      ? baseList
      : baseList.filter(t => getTransitWaveInfo(t.eta).id === transitFilterWave);

    // Step 4: sort
    const sortByEtaAsc = (a, b) => {
      const da = getDaysUntilEta(a.eta);
      const db = getDaysUntilEta(b.eta);
      const diff = (da === null ? 99999 : da) - (db === null ? 99999 : db);
      if (diff !== 0) return diff;
      const la = isNonFilamentKind(a.kind) ? (a.name || '') : (a.color || '');
      const lb = isNonFilamentKind(b.kind) ? (b.name || '') : (b.color || '');
      return la.localeCompare(lb, 'ru');
    };

    if (sortMode === 'eta-asc' || sortMode === 'mat') {
      list = [...list].sort(sortByEtaAsc);
    } else if (sortMode !== 'default') {
      list = [...list].sort((a, b) => {
        if (sortMode === 'eta-desc') {
          const da = getDaysUntilEta(a.eta);
          const db = getDaysUntilEta(b.eta);
          return (db === null ? -99999 : db) - (da === null ? -99999 : da);
        }
        if (sortMode === 'price-asc') return ((Number(a.price) || 0) * (Number(a.qty) || 1)) - ((Number(b.price) || 0) * (Number(b.qty) || 1));
        if (sortMode === 'price-desc') return ((Number(b.price) || 0) * (Number(b.qty) || 1)) - ((Number(a.price) || 0) * (Number(a.qty) || 1));
        if (sortMode === 'alpha') {
          const la = isNonFilamentKind(a.kind) ? (a.name || '') : (a.color || '');
          const lb = isNonFilamentKind(b.kind) ? (b.name || '') : (b.color || '');
          return la.localeCompare(lb, 'ru');
        }
        return 0;
      });
    }

    const el = document.getElementById('transitList');
    if (!list.length) {
      el.innerHTML = `<div class="empty-state">${state.transit.length ? 'По выбранному фильтру заказов нет' : 'Активных доставок нет'}</div>`;
      return;
    }

    const renderTile = t => {
      const isHw = t.kind === 'hardware';
      const isPart = t.kind === 'part';
      const wave = getTransitWaveInfo(t.eta);
      const etaShort = formatEtaShort(t.eta) || '—';
      const qtyNum = Number(t.qty) || 1;
      const totalVal = qtyNum * (Number(t.price) || 0);

      if (isHw || isPart) {
        const kindCls = isPart ? 'is-part' : 'is-hw';
        const titleHint = `${t.name} × ${qtyNum} шт. · ${fmtNum(totalVal)} ₸ · ${formatEtaCountdown(t.eta) || 'без даты'}`;
        return `
          <button type="button" data-tr-open="${esc(t.id)}" class="tr-item-card ${kindCls} ${wave.ring}" title="${esc(titleHint)}" aria-label="${esc(titleHint)}">
            <div class="tr-item-top">
              <span class="tr-item-tag ${kindCls}">${isPart ? '🔧 Запч.' : '🔩 Фурн.'}</span>
              <span class="tr-item-eta ${wave.cls}">${esc(etaShort)}</span>
            </div>
            <div class="tr-item-title">${esc(t.name)}</div>
            <div class="tr-item-foot">
              <span class="tr-item-price">${fmtNum(totalVal)} ₸</span>
              <span class="tr-item-qty ${qtyNum > 1 ? 'is-multi' : ''}">×${qtyNum}</span>
            </div>
          </button>
        `;
      }

      const sf = shortFinish(t.finish);
      const matLabel = sf ? `${t.mat} ${sf}` : t.mat;
      const hex = safeHex(t.hex, '#38bdf8');
      const isTrans = isTransparent(t);
      const gpr = Number(t.gramsPerRoll) || 1000;
      const qtyText = gpr !== 1000 ? `×${qtyNum}·${gpr}г` : `×${qtyNum}`;
      const brandLabel = String(t.brand || '').trim();
      const titleHint = `${t.color} · ${matLabel}${brandLabel ? ` (${brandLabel})` : ''} × ${qtyNum} шт. · ${fmtNum(qtyNum * gpr)} г · ${fmtNum(totalVal)} ₸ · ${formatEtaCountdown(t.eta) || 'без даты'}`;

      return `
        <button type="button" data-tr-open="${esc(t.id)}" class="spool-tile spool-tile-solid tr-tile ${wave.ring}" title="${esc(titleHint)}" aria-label="${esc(titleHint)}">
          <div class="tile-solid-inner tr-tile-inner ${isTrans ? 'is-transparent-solid' : ''}" style="background-color:${hex};">
            <div class="tile-solid-top">
              <span class="tile-pill-mat">${esc(matLabel)}</span>
              <span class="tr-pill-eta ${wave.cls}">${esc(etaShort)}</span>
            </div>
            <div class="tr-tile-bottom">
              <span class="tr-pill-info">
                <span class="tr-pill-color">${esc(t.color)}</span>
                ${brandLabel ? `<span class="tr-pill-brand">${esc(brandLabel)}</span>` : ''}
              </span>
              <span class="tr-pill-qty ${qtyNum > 1 ? 'is-multi' : ''}">${esc(qtyText)}</span>
            </div>
          </div>
        </button>
      `;
    };

    const renderCompactRow = t => {
      const isHw = t.kind === 'hardware';
      const isPart = t.kind === 'part';
      const isNonFil = isHw || isPart;
      const wave = getTransitWaveInfo(t.eta);
      const etaShort = formatEtaShort(t.eta) || (t.eta ? t.eta : '—');
      const qtyNum = Number(t.qty) || 1;
      const totalVal = qtyNum * (Number(t.price) || 0);
      const leftIcon = isPart
        ? `<div class="tr-row-part-icon" aria-hidden="true">🔧</div>`
        : (isHw
          ? `<div class="tr-row-hw-icon" aria-hidden="true">🔩</div>`
          : `<div class="tr-row-swatch ${isTransparent(t) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(t.hex, '#38bdf8')};"></div>`);
      const mainTitle = isNonFil ? esc(t.name) : esc(t.color);
      const badgeHtml = isPart
        ? `<span class="badge badge-part">Запч.</span>`
        : (isHw
          ? `<span class="badge badge-hw">Фурн.</span>`
          : `<span class="badge ${matBadgeClass(t.mat)}">${esc(t.mat)}</span>`);
      const subParts = isPart
        ? [t.compat || '', t.platform || 'Pinduoduo', `${fmtNum(totalVal)} ₸`].filter(Boolean)
        : (isHw
          ? [t.platform || 'Pinduoduo', `${fmtNum(totalVal)} ₸`]
          : [t.brand || '', `${t.finish || 'Базовый'}`, `${fmtNum(qtyNum * (Number(t.gramsPerRoll) || 1000))} г`, `${fmtNum(totalVal)} ₸`].filter(Boolean));

      return `
        <div class="tr-row ${wave.id === 'late' ? 'is-late' : (wave.id === 'soon' ? 'is-soon' : '')} ${isPart ? 'is-part' : (isHw ? 'is-hw' : '')}">
          <button type="button" data-tr-open="${esc(t.id)}" class="tr-row-main" title="Открыть детали заказа">
            ${leftIcon}
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-15 min-w-0">
                <span class="text-xs font-bold truncate">${mainTitle}</span>
                <span class="text-xs font-bold tabular shrink-0" style="color:${qtyNum > 1 ? 'var(--emerald-text)' : 'var(--sky)'};">×${qtyNum}</span>
                ${badgeHtml}
                <span class="tr-row-eta ${wave.cls}">${esc(etaShort)}</span>
              </div>
              <div class="text-11 text-muted truncate tabular" style="margin-top:2px;">${esc(subParts.join(' · '))}</div>
            </div>
          </button>
          <div class="tr-row-actions">
            ${t.track ? `<button type="button" data-action="copy-track" data-track="${esc(t.track)}" class="btn btn-soft tr-row-btn is-icon" title="Копировать трек ${esc(t.track)}" aria-label="Копировать трек">📦</button>` : ''}
            <button type="button" data-action="edit-transit" data-id="${esc(t.id)}" class="btn btn-outline tr-row-btn is-icon" title="Редактировать" aria-label="Редактировать">✎</button>
            <button type="button" data-action="receive-transit" data-id="${esc(t.id)}" class="btn btn-emerald tr-row-btn" title="Принять на склад">✓<span class="hide-xs"> Принять</span></button>
          </div>
        </div>
      `;
    };

    const renderGroupSummary = items => {
      const filG = items.filter(x => !isNonFilamentKind(x.kind)).reduce((s, x) => s + (Number(x.qty) || 1) * (Number(x.gramsPerRoll) || 1000), 0);
      const hwQ = items.filter(x => isNonFilamentKind(x.kind)).reduce((s, x) => s + (Number(x.qty) || 0), 0);
      const sumT = items.reduce((s, x) => s + (Number(x.qty) || 1) * (Number(x.price) || 0), 0);
      const parts = [`${items.length} зак.`];
      if (filG > 0) parts.push(`${(filG / 1000).toFixed(1)} кг`);
      if (hwQ > 0) parts.push(`+${hwQ} шт.`);
      parts.push(`${fmtNum(sumT)} ₸`);
      return parts.join(' · ');
    };

    const renderItemsBlock = items => mode === 'grid'
      ? `<div class="ov-grid">${items.map(renderTile).join('')}</div>`
      : `<div class="tr-rows-list">${items.map(renderCompactRow).join('')}</div>`;

    if (sortMode === 'eta-asc' && transitFilterWave === 'ALL') {
      const waveMap = new Map();
      list.forEach(t => {
        const w = getTransitWaveInfo(t.eta);
        if (!waveMap.has(w.id)) waveMap.set(w.id, { info: w, items: [] });
        waveMap.get(w.id).items.push(t);
      });
      const orderedWaves = Array.from(waveMap.values()).sort((a, b) => a.info.order - b.info.order);
      el.innerHTML = orderedWaves.map(g => `
        <div class="ov-group-section">
          <div class="ov-group-head">
            <span class="ov-group-title">
              <span class="tr-row-eta ${g.info.cls}" style="font-size:11px; padding:2px 8px;">${esc(g.info.label)}</span>
            </span>
            <span class="ov-group-meta">${esc(renderGroupSummary(g.items))}</span>
          </div>
          ${renderItemsBlock(g.items)}
        </div>
      `).join('');
    } else if (sortMode === 'mat' && transitFilterMat === 'ALL') {
      const matMap = new Map();
      list.forEach(t => {
        const mKey = t.kind === 'part' ? 'Запчасти' : (t.kind === 'hardware' ? 'Фурнитура' : matGroupName(t.mat));
        if (!matMap.has(mKey)) matMap.set(mKey, []);
        matMap.get(mKey).push(t);
      });
      const matOrd = m => (m === 'Фурнитура' ? 98 : (m === 'Запчасти' ? 99 : matGroupOrder(m)));
      const orderedMats = Array.from(matMap.keys()).sort((a, b) => matOrd(a) - matOrd(b));
      el.innerHTML = orderedMats.map(m => {
        const items = matMap.get(m);
        const badgeCls = m === 'Запчасти' ? 'badge-part' : (m === 'Фурнитура' ? 'badge-hw' : matBadgeClass(m));
        return `
          <div class="ov-group-section">
            <div class="ov-group-head">
              <span class="ov-group-title"><span class="badge ${badgeCls}">${esc(m)}</span></span>
              <span class="ov-group-meta">${esc(renderGroupSummary(items))}</span>
            </div>
            ${renderItemsBlock(items)}
          </div>
        `;
      }).join('');
    } else {
      el.innerHTML = renderItemsBlock(list);
    }
  }

  function pushMaintLog(entry) {
    if (!Array.isArray(state.maintenanceLogs)) state.maintenanceLogs = [];
    state.maintenanceLogs.unshift({
      id: 'ML-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      date: entry.date || todayIso(),
      printerId: String(entry.printerId || ''),
      printerName: String(entry.printerName || 'Принтер'),
      taskTitle: String(entry.taskTitle || 'Обслуживание'),
      partId: String(entry.partId || ''),
      partName: String(entry.partName || ''),
      partQty: Math.max(0, Math.round(Number(entry.partQty) || 0)),
      cost: Math.max(0, Math.round(Number(entry.cost) || 0)),
      hoursAtService: Math.max(0, Math.round(Number(entry.hoursAtService) || 0)),
      note: String(entry.note || '').trim()
    });
    if (state.maintenanceLogs.length > 300) state.maintenanceLogs.length = 300;
  }

  function renderFleet() {
    const printers = state.printers || [];
    const parts = state.parts || [];
    const logs = state.maintenanceLogs || [];
    const alerts = getFleetAlertStats();

    document.getElementById('fleetTabPrinters').classList.toggle('active', fleetMode === 'printers');
    document.getElementById('fleetTabParts').classList.toggle('active', fleetMode === 'parts');
    document.getElementById('fleetTabLogs').classList.toggle('active', fleetMode === 'logs');
    document.getElementById('fleetPrintersCount').textContent = `(${printers.length})`;
    document.getElementById('fleetPartsCount').textContent = `(${parts.length})`;
    document.getElementById('fleetLogsCount').textContent = `(${logs.length})`;
    document.getElementById('fleetMaintDueDot').classList.toggle('hidden', alerts.overdueTasks === 0 && alerts.soonTasks === 0);
    document.getElementById('fleetPartsLowDot').classList.toggle('hidden', alerts.partDeficits === 0);

    document.getElementById('addPrinterBtn').classList.toggle('hidden', fleetMode !== 'printers');
    document.getElementById('addPartBtn').classList.toggle('hidden', fleetMode !== 'parts');
    document.getElementById('addMaintLogBtn').classList.toggle('hidden', fleetMode !== 'logs');
    document.getElementById('fleetPrintersToolbar').classList.toggle('hidden', fleetMode !== 'printers' || printers.length === 0);
    const partsTb = document.getElementById('fleetPartsToolbar');
    if (partsTb) {
      partsTb.classList.toggle('hidden', fleetMode !== 'parts');
      partsTb.style.display = fleetMode === 'parts' ? 'flex' : 'none';
    }

    const container = document.getElementById('fleetContent');
    if (fleetMode === 'parts') {
      renderFleetParts(container, alerts);
      return;
    }
    if (fleetMode === 'logs') {
      renderFleetLogs(container);
      return;
    }

    document.getElementById('fleetFilterAll').classList.toggle('active', !fleetFilterDueOnly);
    document.getElementById('fleetFilterDue').classList.toggle('active', fleetFilterDueOnly);
    document.getElementById('fleetFilterDue').textContent = `Требуют ТО${(alerts.overdueTasks + alerts.soonTasks) > 0 ? ` (${alerts.overdueTasks + alerts.soonTasks})` : ''}`;

    if (!printers.length) {
      container.innerHTML = `
        <div class="fleet-onboard-box">
          <div style="font-size:26px;">🛠️</div>
          <div class="text-sm font-bold">Добавьте ваши принтеры Bambu Lab</div>
          <div class="text-xs text-muted" style="max-width:440px;">
            Регламент ТО создаётся автоматически по дням и моточасам (смазка X/Y, винты Z, резак, силиконовый носок, PTFE) с напоминаниями в шапке.
          </div>
          <button type="button" data-fleet-action="add-my-duo" class="btn btn-sm btn-brand">⚡ Добавить A1 mini + A2L Combo</button>
          <div class="fleet-presets-row">
            ${['A1 mini', 'A2L Combo', 'A1', 'P1S', 'X1C'].map(m => `
              <button type="button" data-quick-add-printer="${esc(m)}" class="btn btn-sm btn-outline">+ ${esc(m)}</button>
            `).join('')}
          </div>
        </div>
      `;
      return;
    }

    const partById = new Map(parts.map(p => [p.id, p]));
    let visiblePrinters = printers;
    if (fleetFilterDueOnly) {
      visiblePrinters = printers.filter(pr =>
        pr.status !== 'idle' && (pr.tasks || []).some(tk => {
          const st = getMaintTaskState(tk, pr.hours).code;
          return st === 'overdue' || st === 'soon';
        })
      );
    }

    const summaryHtml = `
      <div class="fleet-summary-grid">
        <div class="fleet-summary-card">
          <div class="text-11 text-muted">Просрочено ТО</div>
          <div class="font-bold tabular" style="font-size:15px; color:${alerts.overdueTasks > 0 ? 'var(--rose)' : 'var(--text-muted)'};">${alerts.overdueTasks}</div>
        </div>
        <div class="fleet-summary-card">
          <div class="text-11 text-muted">Скоро (≤3д / ≤15ч)</div>
          <div class="font-bold tabular" style="font-size:15px; color:${alerts.soonTasks > 0 ? 'var(--amber)' : 'var(--text-muted)'};">${alerts.soonTasks}</div>
        </div>
        <div class="fleet-summary-card">
          <div class="text-11 text-muted">Запчасти в дефиците</div>
          <div class="font-bold tabular" style="font-size:15px; color:${alerts.partDeficits > 0 ? 'var(--rose)' : 'var(--emerald-text)'};">${alerts.partDeficits}</div>
        </div>
      </div>
    `;

    if (!visiblePrinters.length) {
      container.innerHTML = summaryHtml + `<div class="empty-state">Все активные принтеры обслужены — срочных задач ТО нет 🎉</div>`;
      return;
    }

    const statusBadge = st => {
      if (st === 'maintenance') return `<span class="badge badge-pill badge-warn">На ТО</span>`;
      if (st === 'idle') return `<span class="badge badge-pill badge-other">Простой</span>`;
      return `<span class="badge badge-pill badge-ok">В работе</span>`;
    };

    container.innerHTML = summaryHtml + `
      <div class="fleet-printers-grid">
        ${visiblePrinters.map(pr => {
          const sortedTasks = [...(pr.tasks || [])]
            .map(tk => ({ tk, st: getMaintTaskState(tk, pr.hours) }))
            .sort((a, b) => (a.st.sortOrder - b.st.sortOrder) || ((a.st.daysLeft ?? 999) - (b.st.daysLeft ?? 999)));
          const hasOverdue = pr.status !== 'idle' && sortedTasks.some(x => x.st.code === 'overdue');
          const hasSoon = pr.status !== 'idle' && !hasOverdue && sortedTasks.some(x => x.st.code === 'soon');

          return `
            <div class="card printer-card ${hasOverdue ? 'has-overdue' : (hasSoon ? 'has-soon' : '')}">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <div class="printer-icon-box" title="Модель ${esc(pr.model)}">${esc(pr.model.slice(0, 4))}</div>
                  <div class="min-w-0">
                    <div class="text-sm font-bold truncate">${esc(pr.name)}</div>
                    <div class="printer-meta-bar">
                      <span>${esc(pr.model)}</span>
                      <span>· Сопло ${esc(pr.nozzle || '0.4 мм')}</span>
                      <span class="tabular">· ${fmtNum(pr.hours || 0)} ч</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${statusBadge(pr.status)}
                  <button type="button" data-fleet-action="edit-printer" data-pr="${esc(pr.id)}" class="btn btn-xs btn-outline" title="Настройки принтера" style="min-width:30px; padding:0;">✎</button>
                </div>
              </div>

              ${pr.note ? `<div class="text-11 text-muted">${esc(pr.note)}</div>` : ''}

              ${sortedTasks.length ? `
                <div class="maint-list">
                  ${sortedTasks.map(({ tk, st }) => {
                    const linkedPart = tk.partId ? partById.get(tk.partId) : null;
                    const intervalTxt = tk.intervalHours > 0
                      ? `раз в ${tk.intervalDays} дн. / ${tk.intervalHours} ч`
                      : `раз в ${tk.intervalDays} дн.`;
                    return `
                      <div class="maint-row ${st.code === 'overdue' ? 'is-overdue' : (st.code === 'soon' ? 'is-soon' : '')}">
                        <div class="min-w-0 flex-1">
                          <div class="flex items-center gap-15" style="flex-wrap:wrap;">
                            <span class="text-xs font-bold">${esc(tk.title)}</span>
                            <span class="maint-due-pill ${st.cls}">${esc(st.label)}</span>
                          </div>
                          <div class="text-11 text-muted tabular" style="margin-top:2px;">
                            ${esc(intervalTxt)}${tk.lastDone ? ` · посл. ${formatShortDateRu(tk.lastDone)}` : ''}${tk.intervalHours > 0 && tk.lastDoneHours > 0 ? ` (${fmtNum(tk.lastDoneHours)} ч)` : ''}
                            ${linkedPart ? ` · <span style="color:#5eead4;">🔧 ${esc(linkedPart.name)} (${linkedPart.qty} шт.)</span>` : ''}
                          </div>
                          ${tk.note ? `<div class="text-11 text-muted" style="margin-top:2px; opacity:0.85;">${esc(tk.note)}</div>` : ''}
                        </div>
                        <div class="maint-actions">
                          <button type="button" data-fleet-action="done-task" data-pr="${esc(pr.id)}" data-task="${esc(tk.id)}" class="btn btn-emerald maint-done-btn" title="Отметить выполненным">✓</button>
                          <button type="button" data-fleet-action="edit-task" data-pr="${esc(pr.id)}" data-task="${esc(tk.id)}" class="btn btn-outline maint-done-btn" title="Редактировать задачу" style="padding:0 7px;">✎</button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `<div class="text-xs text-muted">Список задач ТО пуст — добавьте регламент обслуживания.</div>`}

              <div class="flex items-center gap-15">
                <button type="button" data-fleet-action="add-task" data-pr="${esc(pr.id)}" class="btn btn-xs btn-soft flex-1">+ Задача ТО</button>
                <button type="button" data-fleet-action="add-hours" data-pr="${esc(pr.id)}" class="btn btn-xs btn-outline">⏱ Часы</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderFleetParts(container, alerts) {
    document.getElementById('partsFilterAll').classList.toggle('active', !partsFilterLow);
    document.getElementById('partsFilterLow').classList.toggle('active', partsFilterLow);
    const sortSel = document.getElementById('partsSortSelect');
    const sortMode = uiPrefs.partsSort || 'default';
    if (sortSel) sortSel.value = sortMode;

    const q = partsSearch.trim().toLowerCase();
    let list = (state.parts || []).filter(p => {
      if (partsFilterLow && getPartStatus(p).code !== 'low') return false;
      if (q) {
        const hay = `${p.id} ${p.name} ${p.compat} ${p.platform} ${p.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode !== 'default') {
      list = [...list].sort((a, b) => {
        if (sortMode === 'qty-asc') return (Number(a.qty) || 0) - (Number(b.qty) || 0);
        if (sortMode === 'price-desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
        if (sortMode === 'alpha') return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
        return 0;
      });
    }

    if (!list.length) {
      container.innerHTML = (state.parts || []).length
        ? `<div class="empty-state">Запчасти по фильтру не найдены</div>`
        : `
          <div class="fleet-onboard-box">
            <div style="font-size:26px;">🔧</div>
            <div class="text-sm font-bold">Склад запчастей Bambu Lab пуст</div>
            <div class="text-xs text-muted" style="max-width:420px;">
              Храните здесь сопла, резаки, силиконовые носки, трубки PTFE, пластины PEI и смазку — они не смешиваются с фурнитурой в «Калькуляторе», но автоматически попадают в «Докупить» и «В пути».
            </div>
            <button type="button" data-fleet-action="new-part" class="btn btn-sm btn-brand">+ Добавить первую запчасть</button>
          </div>
        `;
      return;
    }

    const deficitBanner = alerts && alerts.partDeficits > 0 ? `
      <div class="fleet-alert-bar">
        <span>⚠ Запчастей ниже порога: <strong>${alerts.partDeficits}</strong> — они уже добавлены в раздел «Докупить».</span>
        <button type="button" data-fleet-action="go-buy" class="btn btn-xs btn-rose">Открыть «Докупить» →</button>
      </div>
    ` : '';

    container.innerHTML = deficitBanner + `
      <div class="cards-grid cols-3">
        ${list.map(p => {
          const st = getPartStatus(p);
          const pct = p.min > 0 ? Math.max(0, Math.min(100, Math.round((p.qty / (p.min * 2)) * 100))) : 100;
          const barColor = st.code === 'low' ? 'var(--rose)' : (p.qty <= p.min * 1.3 ? 'var(--amber)' : 'var(--emerald)');
          return `
            <div class="card ${st.code === 'low' ? 'card-deficit' : ''}">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <div class="part-icon-box" aria-hidden="true">🔧</div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-15">
                      <span class="text-11 text-muted font-bold">${esc(p.id)}</span>
                      <span class="text-sm font-bold truncate">${esc(p.name)}</span>
                    </div>
                    <div class="text-11 text-muted truncate">${esc(p.compat || 'Все Bambu')} · ${fmtNum(p.price)} ₸/шт · ${esc(p.platform || 'Pinduoduo')}</div>
                  </div>
                </div>
                <span class="badge badge-pill ${st.badge} shrink-0">${esc(st.label)}</span>
              </div>

              <div>
                <div class="flex items-center justify-between text-xs mb-1">
                  <span class="font-bold tabular">${fmtNum(p.qty)} шт. <span class="text-11 text-muted" style="font-weight:400;">(${fmtNum(p.qty * p.price)} ₸)</span></span>
                  <span class="text-11 text-muted">Порог ${p.min} шт.</span>
                </div>
                <div class="progress-track progress-track-lg">
                  <div class="progress-fill" style="width:${pct}%; background:${barColor};"></div>
                </div>
              </div>

              ${p.note ? `<div class="text-11 text-muted">${esc(p.note)}</div>` : ''}

              <div class="flex items-center gap-15">
                <button type="button" data-fleet-action="part-dec1" data-part="${esc(p.id)}" class="btn btn-sm btn-soft" style="min-width:44px;">−1</button>
                <button type="button" data-fleet-action="part-restock" data-part="${esc(p.id)}" class="btn btn-sm btn-soft flex-1">+ Приход</button>
                <button type="button" data-fleet-action="part-edit" data-part="${esc(p.id)}" class="btn btn-sm btn-outline" title="Редактировать" aria-label="Редактировать">✎</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderFleetLogs(container) {
    const logs = state.maintenanceLogs || [];
    if (!logs.length) {
      container.innerHTML = `
        <div class="fleet-onboard-box">
          <div style="font-size:24px;">📋</div>
          <div class="text-sm font-bold">История ТО и ремонтов пока пуста</div>
          <div class="text-xs text-muted" style="max-width:420px;">
            Каждая отметка «✓» по регламенту ТО (и любые внеплановые замены сопел/деталей) сохраняется здесь с датой, часами и стоимостью запчастей, а также зеркалируется на лист «Ремонты» в Google Таблице.
          </div>
          <button type="button" data-fleet-action="new-maint-log" class="btn btn-sm btn-brand">+ Записать ремонт / ТО</button>
        </div>
      `;
      return;
    }

    const totalCost = logs.reduce((s, m) => s + (Number(m.cost) || 0), 0);
    const totalParts = logs.reduce((s, m) => s + (Number(m.partQty) || 0), 0);

    container.innerHTML = `
      <div class="fleet-summary-grid">
        <div class="fleet-summary-card">
          <div class="text-11 text-muted">Записей ТО</div>
          <div class="font-bold tabular" style="font-size:15px;">${fmtNum(logs.length)}</div>
        </div>
        <div class="fleet-summary-card">
          <div class="text-11 text-muted">Запчастей списано</div>
          <div class="font-bold tabular" style="font-size:15px; color:#5eead4;">${fmtNum(totalParts)} шт.</div>
        </div>
        <div class="fleet-summary-card">
          <div class="text-11 text-muted">Затраты на ремонт</div>
          <div class="font-bold tabular" style="font-size:15px; color:var(--amber);">${fmtNum(totalCost)} ₸</div>
        </div>
      </div>
      <div class="maint-log-list">
        ${logs.map(m => `
          <div class="maint-log-card">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-15" style="flex-wrap:wrap;">
                <span class="badge badge-pla">${esc(m.printerName)}</span>
                <span class="text-xs font-bold">${esc(m.taskTitle)}</span>
              </div>
              <div class="text-11 text-muted tabular" style="margin-top:4px;">
                ${esc(m.date)}${m.hoursAtService > 0 ? ` · ${fmtNum(m.hoursAtService)} ч` : ''}
                ${m.partName ? ` · <span style="color:#5eead4;">🔧 ${esc(m.partName)} ×${m.partQty || 1}</span>` : ''}
                ${m.cost > 0 ? ` · <strong style="color:var(--text);">${fmtNum(m.cost)} ₸</strong>` : ''}
              </div>
              ${m.note ? `<div class="text-11 text-muted" style="margin-top:3px;">${esc(m.note)}</div>` : ''}
            </div>
            <button type="button" data-fleet-action="del-maint-log" data-log="${esc(m.id)}" class="btn btn-xs btn-outline shrink-0" style="color:var(--rose); min-width:30px; padding:0;" title="Удалить запись">✕</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function openManualMaintLogModal() {
    const printers = state.printers || [];
    const parts = state.parts || [];
    const prOpts = printers.length
      ? printers.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.model)}, ${fmtNum(p.hours || 0)} ч)</option>`).join('')
      : `<option value="">— Общий ремонт —</option>`;
    const partOpts = `<option value="">— Без списания запчасти —</option>` + parts.map(p =>
      `<option value="${esc(p.id)}">🔧 ${esc(p.name)} (ост. ${p.qty} шт. · ${fmtNum(p.price)} ₸)</option>`
    ).join('');

    openModal({
      title: 'Запись ремонта / ТО',
      bodyHtml: `
        <form id="manualMaintLogForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="mlPrinter">Принтер</label>
              <select id="mlPrinter" class="select">${prOpts}</select>
            </div>
            <div>
              <label class="field-label" for="mlDate">Дата</label>
              <input id="mlDate" type="date" value="${todayIso()}" class="input" />
            </div>
          </div>
          <div>
            <label class="field-label" for="mlTitle">Выполненная работа / ремонт</label>
            <input id="mlTitle" type="text" required placeholder="Например, Замена сопла 0.4 мм или трубки PTFE" class="input" />
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="mlPart">Списать запчасть</label>
              <select id="mlPart" class="select">${partOpts}</select>
            </div>
            <div>
              <label class="field-label" for="mlPartQty">Кол-во (шт.)</label>
              <input id="mlPartQty" type="number" inputmode="numeric" min="1" value="1" class="input" />
            </div>
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="mlHours">Наработка принтера (ч)</label>
              <input id="mlHours" type="number" inputmode="numeric" min="0" value="${printers[0]?.hours || 0}" class="input" />
            </div>
            <div>
              <label class="field-label" for="mlNote">Комментарий</label>
              <input id="mlNote" type="text" placeholder="Причина замены / заметка" class="input" />
            </div>
          </div>
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="manualMaintLogForm" class="btn btn-emerald flex-1">Сохранить запись</button>
      `
    });

    const prSel = document.getElementById('mlPrinter');
    const hrsInp = document.getElementById('mlHours');
    prSel.addEventListener('change', () => {
      const picked = printers.find(x => x.id === prSel.value);
      if (picked) hrsInp.value = picked.hours || 0;
    });

    document.getElementById('manualMaintLogForm').addEventListener('submit', e => {
      e.preventDefault();
      const title = document.getElementById('mlTitle').value.trim();
      if (!title) { showToast('Укажите выполненную работу'); return; }
      const pr = printers.find(x => x.id === prSel.value) || null;
      const part = parts.find(x => x.id === document.getElementById('mlPart').value) || null;
      const reqQty = Math.max(1, Math.round(Number(document.getElementById('mlPartQty').value) || 1));
      const hoursVal = Math.max(0, Math.round(Number(hrsInp.value) || 0));
      const dateVal = document.getElementById('mlDate').value || todayIso();
      const noteVal = document.getElementById('mlNote').value.trim();

      pushUndoSnapshot();
      if (pr && hoursVal > (Number(pr.hours) || 0)) pr.hours = hoursVal;
      let usedQty = 0;
      let usedCost = 0;
      if (part) {
        usedQty = Math.min(part.qty, reqQty);
        if (usedQty > 0) {
          part.qty = Math.max(0, part.qty - usedQty);
          usedCost = usedQty * (Number(part.price) || 0);
          recordDailyPartUsage(usedQty, usedCost, dateVal);
        }
      }
      pushMaintLog({
        date: dateVal,
        printerId: pr ? pr.id : '',
        printerName: pr ? pr.name : 'Мастерская',
        taskTitle: title,
        partId: part ? part.id : '',
        partName: part ? part.name : '',
        partQty: usedQty,
        cost: usedCost,
        hoursAtService: hoursVal,
        note: noteVal
      });
      logAction('maint', `Ремонт · ${pr ? pr.name : 'Парк'}: ${title}${usedQty > 0 ? ` (−${usedQty} ${part.name})` : ''}`, usedCost > 0 ? { cost: usedCost, mat: 'Запчасти', hwQty: usedQty } : {});
      saveState();
      closeModal();
      renderActiveView();
      showToast('Запись ремонта сохранена', true);
    });
  }

  function openPrinterFormModal(editId = null, prefillModel = null) {
    const pr = editId ? (state.printers || []).find(x => x.id === editId) : null;
    const defId = pr ? pr.id : nextPrinterId();
    const models = ['A1 mini', 'A2L Combo', 'A1', 'P1S', 'P1P', 'X1C', 'H2D', 'Другой'];
    const initModel = pr ? pr.model : (prefillModel || 'A1 mini');
    if (!models.includes(initModel)) models.push(initModel);
    const sameModelCount = (state.printers || []).filter(x => x.model === initModel).length;
    const defName = pr ? pr.name : `Bambu Lab ${initModel}${sameModelCount > 0 ? ` #${sameModelCount + 1}` : ''}`;

    openModal({
      title: pr ? `Принтер · ${esc(pr.name)}` : 'Добавить принтер Bambu Lab',
      bodyHtml: `
        <form id="printerForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="pfName">Название принтера</label>
              <input id="pfName" type="text" required value="${esc(defName)}" placeholder="Например, Bambu Lab A1 mini" class="input" />
            </div>
            <div>
              <label class="field-label" for="pfModel">Модель</label>
              <select id="pfModel" class="select">
                ${models.map(m => `<option value="${esc(m)}" ${m === initModel ? 'selected' : ''}>${esc(m)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-3">
            <div>
              <label class="field-label" for="pfNozzle">Сопло</label>
              <input id="pfNozzle" type="text" value="${esc(pr?.nozzle || '0.4 мм')}" placeholder="0.4 мм (закал.)" class="input" />
            </div>
            <div>
              <label class="field-label" for="pfHours">Наработка (ч)</label>
              <input id="pfHours" type="number" inputmode="numeric" min="0" value="${pr?.hours ?? 0}" class="input" />
            </div>
            <div>
              <label class="field-label" for="pfStatus">Статус</label>
              <select id="pfStatus" class="select">
                <option value="active" ${(pr?.status || 'active') === 'active' ? 'selected' : ''}>В работе</option>
                <option value="maintenance" ${pr?.status === 'maintenance' ? 'selected' : ''}>На ТО</option>
                <option value="idle" ${pr?.status === 'idle' ? 'selected' : ''}>Простой</option>
              </select>
            </div>
          </div>
          <div>
            <label class="field-label" for="pfNote">Примечание</label>
            <input id="pfNote" type="text" value="${esc(pr?.note || '')}" placeholder="Пластина PEI, место установки, нюансы..." class="input" />
          </div>
          ${!pr ? `
            <label class="check-row">
              <input id="pfUseTemplate" type="checkbox" checked />
              <span>Добавить готовый регламент ТО (дни + часы) под модель</span>
            </label>
            <label class="check-row">
              <input id="pfStartToday" type="checkbox" checked />
              <span>Считать отсчёт ТО от сегодня и текущих часов</span>
            </label>
          ` : ''}
        </form>
      `,
      footHtml: `
        ${pr ? `<button id="pfDeleteBtn" type="button" class="btn btn-rose-soft">Удалить</button>` : '<button type="button" data-close-modal class="btn btn-outline">Отмена</button>'}
        <button type="submit" form="printerForm" class="btn btn-brand flex-1">${pr ? 'Сохранить' : 'Добавить принтер'}</button>
      `
    });

    if (!pr) {
      let nameEdited = false;
      const nameEl = document.getElementById('pfName');
      const modelEl = document.getElementById('pfModel');
      nameEl.addEventListener('input', () => { nameEdited = true; });
      modelEl.addEventListener('change', () => {
        if (nameEdited) return;
        const m = modelEl.value;
        const cnt = (state.printers || []).filter(x => x.model === m).length;
        nameEl.value = `Bambu Lab ${m}${cnt > 0 ? ` #${cnt + 1}` : ''}`;
      });
    }

    if (pr) {
      document.getElementById('pfDeleteBtn').addEventListener('click', () => {
        openConfirmModal('Удалить принтер?', `Принтер «${pr.name}» и его график ТО будут удалены.`, 'Удалить', () => {
          pushUndoSnapshot();
          state.printers = (state.printers || []).filter(x => x.id !== pr.id);
          logAction('delete', `Удалён принтер ${pr.name}`);
          saveState();
          renderActiveView();
          showToast('Принтер удалён', true);
        });
      });
    }

    document.getElementById('printerForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('pfName').value.trim();
      if (!name) { showToast('Укажите название принтера'); return; }
      const model = document.getElementById('pfModel').value;
      const hoursVal = Math.max(0, Math.round(Number(document.getElementById('pfHours').value) || 0));
      const obj = {
        id: pr ? pr.id : defId,
        name,
        model,
        nozzle: document.getElementById('pfNozzle').value.trim() || '0.4 мм',
        hours: hoursVal,
        status: document.getElementById('pfStatus').value,
        note: document.getElementById('pfNote').value.trim(),
        tasks: pr ? (pr.tasks || []) : (document.getElementById('pfUseTemplate').checked ? buildDefaultMaintTasks(model, document.getElementById('pfStartToday').checked, hoursVal) : [])
      };
      pushUndoSnapshot();
      if (!Array.isArray(state.printers)) state.printers = [];
      if (pr) {
        Object.assign(pr, obj);
        logAction('edit', `Обновлён принтер ${obj.name}`);
      } else {
        state.printers.push(obj);
        logAction('add', `Добавлен принтер ${obj.name} (${obj.model})`);
      }
      saveState();
      closeModal();
      renderActiveView();
      showToast(pr ? 'Принтер обновлён' : `Принтер ${obj.name} добавлен`, true);
    });
  }

  function openMaintTaskModal(printerId, taskId = null) {
    const pr = (state.printers || []).find(x => x.id === printerId);
    if (!pr) return;
    const tk = taskId ? (pr.tasks || []).find(x => x.id === taskId) : null;
    const partOpts = `<option value="">— Без списания запчасти —</option>` + (state.parts || []).map(p =>
      `<option value="${esc(p.id)}" ${tk?.partId === p.id ? 'selected' : ''}>🔧 ${esc(p.name)} (ост. ${p.qty} шт.)</option>`
    ).join('');

    openModal({
      title: tk ? `Задача ТО · ${esc(pr.name)}` : `Новая задача ТО · ${esc(pr.name)}`,
      bodyHtml: `
        <form id="maintTaskForm" style="display:flex; flex-direction:column; gap:10px;">
          <div>
            <label class="field-label" for="mtTitle">Что нужно обслуживать</label>
            <input id="mtTitle" type="text" required value="${esc(tk?.title || '')}" placeholder="Например, Замена резака филамента" class="input" />
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="mtInterval">Интервал (дней)</label>
              <input id="mtInterval" type="number" inputmode="numeric" min="1" max="365" value="${tk?.intervalDays || 30}" class="input" />
            </div>
            <div>
              <label class="field-label" for="mtIntervalHours">Интервал (ч, 0 = выкл)</label>
              <input id="mtIntervalHours" type="number" inputmode="numeric" min="0" max="10000" value="${tk?.intervalHours ?? 300}" class="input" />
            </div>
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="mtLastDone">Последнее ТО (дата)</label>
              <input id="mtLastDone" type="date" value="${esc(tk?.lastDone || todayIso())}" class="input" />
            </div>
            <div>
              <label class="field-label" for="mtLastDoneHours">Наработка при ТО (ч)</label>
              <input id="mtLastDoneHours" type="number" inputmode="numeric" min="0" value="${tk ? (tk.lastDoneHours ?? pr.hours ?? 0) : (pr.hours || 0)}" class="input" />
            </div>
          </div>
          <div>
            <label class="field-label" for="mtPartId">Привязать запчасть со склада (опционально)</label>
            <select id="mtPartId" class="select">${partOpts}</select>
          </div>
          <div>
            <label class="field-label" for="mtNote">Памятка / чем обслуживать</label>
            <input id="mtNote" type="text" value="${esc(tk?.note || '')}" placeholder="Например, смазочное масло / без смазки" class="input" />
          </div>
        </form>
      `,
      footHtml: `
        ${tk ? `<button id="mtDeleteBtn" type="button" class="btn btn-rose-soft">Удалить</button>` : '<button type="button" data-close-modal class="btn btn-outline">Отмена</button>'}
        <button type="submit" form="maintTaskForm" class="btn btn-brand flex-1">${tk ? 'Сохранить' : 'Добавить задачу'}</button>
      `
    });

    if (tk) {
      document.getElementById('mtDeleteBtn').addEventListener('click', () => {
        openConfirmModal('Удалить задачу ТО?', `Удалить «${tk.title}» у принтера ${pr.name}?`, 'Удалить', () => {
          pushUndoSnapshot();
          pr.tasks = (pr.tasks || []).filter(x => x.id !== tk.id);
          saveState();
          renderActiveView();
          showToast('Задача ТО удалена', true);
        });
      });
    }

    document.getElementById('maintTaskForm').addEventListener('submit', e => {
      e.preventDefault();
      const title = document.getElementById('mtTitle').value.trim();
      if (!title) { showToast('Укажите название задачи'); return; }
      const obj = {
        id: tk ? tk.id : ('MT-' + Date.now()),
        title,
        intervalDays: Math.max(1, Math.min(365, Math.round(Number(document.getElementById('mtInterval').value) || 30))),
        intervalHours: Math.max(0, Math.min(10000, Math.round(Number(document.getElementById('mtIntervalHours').value) || 0))),
        lastDone: document.getElementById('mtLastDone').value,
        lastDoneHours: Math.max(0, Math.round(Number(document.getElementById('mtLastDoneHours').value) || 0)),
        partId: document.getElementById('mtPartId').value || '',
        note: document.getElementById('mtNote').value.trim()
      };
      pushUndoSnapshot();
      if (!Array.isArray(pr.tasks)) pr.tasks = [];
      if (tk) Object.assign(tk, obj);
      else pr.tasks.push(obj);
      saveState();
      closeModal();
      renderActiveView();
      showToast(tk ? 'Задача ТО обновлена' : 'Задача ТО добавлена', true);
    });
  }

  function completeMaintTask(printerId, taskId) {
    const pr = (state.printers || []).find(x => x.id === printerId);
    const tk = pr ? (pr.tasks || []).find(x => x.id === taskId) : null;
    if (!pr || !tk) return;
    const linkedPart = tk.partId ? (state.parts || []).find(p => p.id === tk.partId) : null;

    if (!linkedPart) {
      pushUndoSnapshot();
      const today = todayIso();
      tk.lastDone = today;
      tk.lastDoneHours = Math.max(0, Number(pr.hours) || 0);
      if (pr.status === 'maintenance') pr.status = 'active';
      pushMaintLog({
        date: today,
        printerId: pr.id,
        printerName: pr.name,
        taskTitle: tk.title,
        hoursAtService: pr.hours || 0
      });
      logAction('maint', `ТО · ${pr.name}: ${tk.title}`);
      saveState();
      renderActiveView();
      showToast(`ТО выполнено: ${tk.title}`, true);
      return;
    }

    openModal({
      title: `Выполнено ТО · ${esc(pr.name)}`,
      bodyHtml: `
        <form id="maintDoneForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="text-sm font-bold">${esc(tk.title)}</div>
          <label class="check-row">
            <input id="mdDeductPart" type="checkbox" ${linkedPart.qty > 0 ? 'checked' : ''} ${linkedPart.qty <= 0 ? 'disabled' : ''} />
            <span>Списать 1 шт. <strong>${esc(linkedPart.name)}</strong> со склада запчастей (ост. ${linkedPart.qty} шт.)</span>
          </label>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="mdHours">Наработка принтера (ч)</label>
              <input id="mdHours" type="number" inputmode="numeric" min="0" value="${pr.hours || 0}" class="input" />
            </div>
            <div>
              <label class="field-label" for="mdNote">Заметка (опц.)</label>
              <input id="mdNote" type="text" placeholder="Состояние узла..." class="input" />
            </div>
          </div>
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="maintDoneForm" class="btn btn-emerald flex-1">✓ Подтвердить ТО</button>
      `
    });

    document.getElementById('maintDoneForm').addEventListener('submit', e => {
      e.preventDefault();
      pushUndoSnapshot();
      const today = todayIso();
      const hrs = Math.max(0, Math.round(Number(document.getElementById('mdHours').value) || 0));
      const noteVal = document.getElementById('mdNote').value.trim();
      pr.hours = hrs;
      tk.lastDone = today;
      tk.lastDoneHours = hrs;
      if (pr.status === 'maintenance') pr.status = 'active';
      const deductChk = document.getElementById('mdDeductPart');
      let partNote = '';
      let usedQty = 0;
      let pCost = 0;
      if (deductChk && deductChk.checked && linkedPart.qty > 0) {
        linkedPart.qty = Math.max(0, linkedPart.qty - 1);
        usedQty = 1;
        pCost = Number(linkedPart.price) || 0;
        recordDailyPartUsage(1, pCost);
        partNote = ` (−1 ${linkedPart.name})`;
        logAction('maint', `ТО · ${pr.name}: ${tk.title}${partNote}`, { cost: pCost, mat: 'Запчасти', hwQty: 1 });
      } else {
        logAction('maint', `ТО · ${pr.name}: ${tk.title}`);
      }
      pushMaintLog({
        date: today,
        printerId: pr.id,
        printerName: pr.name,
        taskTitle: tk.title,
        partId: usedQty > 0 ? linkedPart.id : '',
        partName: usedQty > 0 ? linkedPart.name : '',
        partQty: usedQty,
        cost: pCost,
        hoursAtService: hrs,
        note: noteVal
      });
      saveState();
      closeModal();
      renderActiveView();
      showToast(`ТО выполнено${partNote}`, true);
    });
  }

  function openPrinterHoursModal(printerId) {
    const pr = (state.printers || []).find(x => x.id === printerId);
    if (!pr) return;
    openModal({
      title: `Наработка · ${esc(pr.name)}`,
      bodyHtml: `
        <form id="prHoursForm" style="display:flex; flex-direction:column; gap:10px;">
          <div>
            <label class="field-label" for="phVal">Общее время печати на экране принтера (ч)</label>
            <input id="phVal" type="number" inputmode="numeric" min="0" required autofocus value="${pr.hours || 0}" class="input font-bold" style="font-size:16px;" />
          </div>
          <div class="quick-4">
            ${[10, 25, 50, 100].map(v => `<button type="button" data-ph-add="${v}" class="btn btn-sm btn-soft">+${v} ч</button>`).join('')}
          </div>
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="prHoursForm" class="btn btn-brand flex-1">Сохранить</button>
      `
    });
    document.querySelectorAll('[data-ph-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('phVal');
        inp.value = (Number(inp.value) || 0) + Number(btn.dataset.phAdd);
      });
    });
    document.getElementById('prHoursForm').addEventListener('submit', e => {
      e.preventDefault();
      pushUndoSnapshot();
      pr.hours = Math.max(0, Math.round(Number(document.getElementById('phVal').value) || 0));
      saveState();
      closeModal();
      renderActiveView();
      showToast(`Наработка ${pr.name}: ${fmtNum(pr.hours)} ч`, true);
    });
  }

  function openPartFormModal(editId = null) {
    const p = editId ? (state.parts || []).find(x => x.id === editId) : null;
    const defId = p ? p.id : nextPartId();
    openModal({
      title: p ? `Запчасть · ${esc(p.id)}` : 'Новая запчасть для принтера',
      bodyHtml: `
        <form id="partForm" style="display:flex; flex-direction:column; gap:10px;">
          ${!p ? `
            <div>
              <div class="field-label">Быстрые шаблоны Bambu Lab</div>
              <div class="part-presets-row">
                ${PART_QUICK_PRESETS.map((pr, idx) => `<button type="button" data-part-preset="${idx}" class="chip chip-xs">${esc(pr.name)}</button>`).join('')}
              </div>
            </div>
          ` : ''}
          <div class="form-grid-3">
            <div>
              <label class="field-label" for="ptId">Код ID</label>
              <input id="ptId" type="text" value="${esc(defId)}" required class="input" />
            </div>
            <div style="grid-column:span 2;">
              <label class="field-label" for="ptName">Название запчасти</label>
              <input id="ptName" type="text" required value="${esc(p?.name || '')}" placeholder="Сопло 0.4 мм, резак, PTFE..." class="input" />
            </div>
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="ptCompat">Совместимость</label>
              <input id="ptCompat" type="text" value="${esc(p?.compat || 'Все Bambu')}" placeholder="A1 / A1 mini / P1S / X1C" class="input" />
            </div>
            <div>
              <label class="field-label" for="ptPlatform">Площадка</label>
              <input id="ptPlatform" type="text" value="${esc(p?.platform || 'Pinduoduo')}" list="platformHints" placeholder="Pinduoduo / Ozon / Kaspi" class="input" />
            </div>
          </div>
          <div class="form-grid-3">
            <div><label class="field-label" for="ptQty">Остаток (шт.)</label><input id="ptQty" type="number" inputmode="numeric" min="0" value="${p?.qty ?? 2}" class="input" /></div>
            <div><label class="field-label" for="ptMin">Порог (шт.)</label><input id="ptMin" type="number" inputmode="numeric" min="0" value="${p?.min ?? 1}" class="input" /></div>
            <div><label class="field-label" for="ptPrice">Цена/шт (₸)</label><input id="ptPrice" type="number" inputmode="numeric" min="0" value="${p?.price ?? 500}" class="input" /></div>
          </div>
          <div>
            <label class="field-label" for="ptNote">Примечание</label>
            <input id="ptNote" type="text" value="${esc(p?.note || '')}" placeholder="Продавец, артикул, нюансы установки" class="input" />
          </div>
        </form>
      `,
      footHtml: `
        ${p ? `<button id="ptDeleteBtn" type="button" class="btn btn-rose-soft">Удалить</button>` : '<button type="button" data-close-modal class="btn btn-outline">Отмена</button>'}
        <button type="submit" form="partForm" class="btn btn-brand flex-1">${p ? 'Сохранить' : 'Добавить'}</button>
      `
    });

    if (!p) {
      document.querySelectorAll('[data-part-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = PART_QUICK_PRESETS[Number(btn.dataset.partPreset)];
          if (!item) return;
          document.getElementById('ptName').value = item.name;
          document.getElementById('ptCompat').value = item.compat;
          document.getElementById('ptPrice').value = item.price;
          document.getElementById('ptMin').value = item.min;
          modalFormDirty = true;
        });
      });
    }

    if (p) {
      document.getElementById('ptDeleteBtn').addEventListener('click', () => {
        openConfirmModal('Удалить запчасть?', `Запчасть ${p.id} (${p.name}) будет удалена со склада.`, 'Удалить', () => {
          pushUndoSnapshot();
          state.parts = (state.parts || []).filter(x => x.id !== p.id);
          (state.printers || []).forEach(pr => {
            (pr.tasks || []).forEach(tk => { if (tk.partId === p.id) tk.partId = ''; });
          });
          logAction('delete', `Удалена запчасть ${p.id} (${p.name})`);
          saveState();
          renderActiveView();
          showToast('Запчасть удалена', true);
        });
      });
    }

    document.getElementById('partForm').addEventListener('submit', e => {
      e.preventDefault();
      const newId = document.getElementById('ptId').value.trim() || defId;
      const dup = (state.parts || []).some(x => x.id === newId && (!p || x.id !== p.id));
      if (dup) { showToast(`ID "${newId}" уже занят`); return; }
      const obj = {
        id: newId,
        name: document.getElementById('ptName').value.trim(),
        compat: document.getElementById('ptCompat').value.trim() || 'Все Bambu',
        qty: Math.max(0, Math.round(Number(document.getElementById('ptQty').value) || 0)),
        min: Math.max(0, Math.round(Number(document.getElementById('ptMin').value) || 0)),
        price: Math.max(0, Number(document.getElementById('ptPrice').value) || 0),
        platform: document.getElementById('ptPlatform').value.trim() || 'Pinduoduo',
        note: document.getElementById('ptNote').value.trim()
      };
      pushUndoSnapshot();
      if (!Array.isArray(state.parts)) state.parts = [];
      if (p) {
        const prevQty = Number(p.qty) || 0;
        const deltaQty = obj.qty - prevQty;
        if (p.id !== newId) {
          (state.printers || []).forEach(pr => {
            (pr.tasks || []).forEach(tk => { if (tk.partId === p.id) tk.partId = newId; });
          });
          state.transit.forEach(t => { if (t.kind === 'part' && t.partId === p.id) t.partId = newId; });
          state.toBuy.forEach(b => { if (b.kind === 'part' && b.partId === p.id) b.partId = newId; });
        }
        Object.assign(p, obj);
        if (deltaQty < 0) {
          const used = Math.abs(deltaQty);
          const usedCost = used * (Number(obj.price) || 0);
          recordDailyPartUsage(used, usedCost);
          logAction('edit', `Запчасть ${obj.id} (${obj.name}): −${used} шт. (ост. ${obj.qty} шт.)`, { cost: usedCost, mat: 'Запчасти', hwQty: used });
        } else if (deltaQty > 0) {
          recordDailyPartRestock(deltaQty * (Number(obj.price) || 0));
          clearDismissedDeficit('part:' + obj.id);
          logAction('edit', `Запчасть ${obj.id} (${obj.name}): +${deltaQty} шт. (ост. ${obj.qty} шт.)`);
        } else {
          logAction('edit', `Изменена запчасть ${obj.id} (${obj.name})`);
        }
      } else {
        state.parts.unshift(obj);
        if (obj.qty > 0 && obj.price > 0) recordDailyPartRestock(obj.qty * obj.price);
        clearDismissedDeficit('part:' + obj.id);
        logAction('add', `Добавлена запчасть ${obj.id} (${obj.name}, ${obj.qty} шт.)`);
      }
      saveState();
      closeModal();
      renderActiveView();
      showToast(p ? 'Запчасть обновлена' : 'Запчасть добавлена', true);
    });
  }

  function openPartRestockModal(id) {
    const p = (state.parts || []).find(x => x.id === id);
    if (!p) return;
    let priceMode = 'avg';
    openModal({
      title: `Пополнить запчасть · ${esc(p.name)}`,
      bodyHtml: `
        <form id="partRestockForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="text-xs text-muted">Сейчас на складе: <strong>${fmtNum(p.qty)} шт.</strong> · ${fmtNum(p.price)} ₸/шт</div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="prAddQty">Поступило (шт.)</label>
              <input id="prAddQty" type="number" inputmode="numeric" min="1" required autofocus value="2" class="input font-bold" style="font-size:16px;" />
            </div>
            <div>
              <label class="field-label" for="prAddPrice">Цена партии (₸/шт)</label>
              <input id="prAddPrice" type="number" inputmode="numeric" min="0" value="${Number(p.price) || 0}" class="input font-bold" style="font-size:16px;" />
            </div>
          </div>
          <div class="quick-4">
            ${[1, 2, 5, 10].map(v => `<button type="button" data-pr-add="${v}" class="btn btn-sm btn-soft">+${v}</button>`).join('')}
          </div>
          <div id="prPriceModeBox" class="price-mode-box hidden">
            <div class="field-label" style="margin:0;">Цена на складе после пополнения</div>
            <div class="seg-group" style="width:100%;">
              <button type="button" id="prPriceAvgBtn" class="seg-btn flex-1 active" style="justify-content:center;">Средняя</button>
              <button type="button" id="prPriceNewBtn" class="seg-btn flex-1" style="justify-content:center;">Новая</button>
            </div>
            <div id="prPriceSummary" class="price-mode-summary tabular"></div>
          </div>
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="partRestockForm" class="btn btn-emerald flex-1">Добавить на склад</button>
      `
    });
    const qtyEl = document.getElementById('prAddQty');
    const priceEl = document.getElementById('prAddPrice');
    const boxEl = document.getElementById('prPriceModeBox');
    const avgBtn = document.getElementById('prPriceAvgBtn');
    const newBtn = document.getElementById('prPriceNewBtn');
    const sumEl = document.getElementById('prPriceSummary');

    const updatePreview = () => {
      const add = Math.max(1, Math.round(Number(qtyEl.value) || 0));
      const np = Math.max(0, Number(priceEl.value) || 0);
      const oldQ = Math.max(0, Number(p.qty) || 0);
      const oldP = Math.max(0, Number(p.price) || 0);
      const showToggle = oldQ > 0 && oldP > 0 && np > 0 && np !== oldP;
      boxEl.classList.toggle('hidden', !showToggle);
      if (!showToggle) return;
      const avgP = calcWeightedUnitPrice(oldQ, oldP, add, np);
      const resP = priceMode === 'avg' ? avgP : np;
      const totalQ = oldQ + add;
      avgBtn.textContent = `Средняя: ${fmtNum(avgP)} ₸`;
      newBtn.textContent = `Новая: ${fmtNum(np)} ₸`;
      avgBtn.classList.toggle('active', priceMode === 'avg');
      newBtn.classList.toggle('active', priceMode === 'new');
      sumEl.innerHTML = `<span>Итог на складе: <strong>${fmtNum(totalQ)} шт. × ${fmtNum(resP)} ₸</strong></span><strong>${fmtNum(totalQ * resP)} ₸</strong>`;
    };

    avgBtn.addEventListener('click', () => { priceMode = 'avg'; updatePreview(); });
    newBtn.addEventListener('click', () => { priceMode = 'new'; updatePreview(); });
    qtyEl.addEventListener('input', updatePreview);
    priceEl.addEventListener('input', updatePreview);
    document.querySelectorAll('[data-pr-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        qtyEl.value = Number(btn.dataset.prAdd);
        updatePreview();
      });
    });
    updatePreview();

    document.getElementById('partRestockForm').addEventListener('submit', e => {
      e.preventDefault();
      const add = Math.max(1, Math.round(Number(qtyEl.value) || 0));
      const np = Math.max(0, Number(priceEl.value) || 0);
      const oldQ = Math.max(0, Number(p.qty) || 0);
      const oldP = Math.max(0, Number(p.price) || 0);
      pushUndoSnapshot();
      const finalPrice = np > 0
        ? (priceMode === 'avg' && oldQ > 0 && oldP > 0 ? calcWeightedUnitPrice(oldQ, oldP, add, np) : np)
        : oldP;
      p.qty = oldQ + add;
      p.price = finalPrice;
      recordDailyPartRestock(add * (np > 0 ? np : oldP));
      clearDismissedDeficit('part:' + p.id);
      logAction('receive', `Запчасть ${p.name}: +${add} шт. (стало ${p.qty} шт., ${fmtNum(finalPrice)} ₸/шт)`);
      saveState();
      closeModal();
      renderActiveView();
      showToast(`+${add} шт. · ${p.qty} шт. по ${fmtNum(finalPrice)} ₸`, true);
    });
  }

  function renderCalc() {
    const c = state.calc;
    const validIds = new Set(state.spools.map(s => s.id));
    c.filaments.forEach(row => {
      if (row.spoolId && !validIds.has(row.spoolId)) {
        row.spoolId = state.spools[0]?.id || '';
      }
    });

    const presetSel = document.getElementById('calcPresetSelect');
    presetSel.innerHTML = `<option value="">— Пресеты (${state.presets.length}) —</option>` +
      state.presets.map(p => `<option value="${esc(p.id)}" ${p.id === activePresetId ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
    document.getElementById('calcDelPresetBtn').classList.toggle('hidden', !activePresetId);

    document.getElementById('calcProjectName').value = c.projectName || '';
    document.getElementById('calcHours').value = c.hours;
    document.getElementById('calcHourRate').value = c.hourRate;
    document.getElementById('calcAmortRate').value = Number.isFinite(Number(c.amortRate)) ? c.amortRate : 100;
    document.getElementById('calcScrap').value = c.scrapPct;
    document.getElementById('calcQty').value = c.qty;
    document.getElementById('calcMarkup').value = c.markup;

    const filContainer = document.getElementById('calcFilRows');
    if (!state.spools.length) {
      filContainer.innerHTML = `<div class="text-xs text-muted">На складе нет катушек для расчёта</div>`;
    } else {
      filContainer.innerHTML = c.filaments.map((row, idx) => {
        const options = state.spools.map(s =>
          `<option value="${esc(s.id)}" ${s.id === row.spoolId ? 'selected' : ''}>${esc(s.id)} · ${esc(s.mat)} ${esc(s.color)} (${fmtNum(s.net)}г)</option>`
        ).join('');
        return `
          <div class="flex items-center gap-15">
            <select data-calc-fil-select="${idx}" class="select flex-1 min-w-0" style="min-height:38px; font-size:12px;">${options}</select>
            <input data-calc-fil-grams="${idx}" type="number" inputmode="numeric" min="0" value="${row.grams}" class="input text-right font-bold" style="width:74px; min-height:38px; font-size:12.5px;" />
            <span class="text-xs text-muted">г</span>
            ${c.filaments.length > 1 ? `<button data-calc-fil-del="${idx}" type="button" class="btn btn-sm btn-outline" style="color:var(--rose); padding:0 8px;">✕</button>` : ''}
          </div>
        `;
      }).join('');
    }

    const hwPresetsEl = document.getElementById('calcHwPresets');
    if (hwPresetsEl) {
      hwPresetsEl.innerHTML = state.hardware.map(h =>
        `<button type="button" data-hw-stock-add="${esc(h.id)}" class="chip">+ ${esc(h.name)} (${fmtNum(h.price)} ₸ · ${h.qty}шт)</button>`
      ).join('');
    }

    const hwContainer = document.getElementById('calcHwRows');
    if (!c.hardware.length) {
      hwContainer.innerHTML = `<div class="text-xs text-muted">Фурнитура не добавлена — выберите позицию со склада выше или нажмите «+ Позиция»</div>`;
    } else {
      hwContainer.innerHTML = c.hardware.map((hw, idx) => {
        const linked = hw.hwId ? state.hardware.find(x => x.id === hw.hwId) : null;
        const hwOpts = `<option value="">— Своя позиция —</option>` + state.hardware.map(h =>
          `<option value="${esc(h.id)}" ${h.id === hw.hwId ? 'selected' : ''}>🔩 ${esc(h.name)} (${h.qty}шт)</option>`
        ).join('');
        return `
          <div style="display:flex; flex-direction:column; gap:5px; padding:6px; border-radius:10px; background:var(--surface-2);">
            <div class="flex items-center gap-15">
              <select data-calc-hw-select="${idx}" class="select flex-1 min-w-0" style="min-height:36px; font-size:12px;">${hwOpts}</select>
              <button data-calc-hw-del="${idx}" type="button" class="btn btn-sm btn-outline" style="color:var(--rose); padding:0 8px;">✕</button>
            </div>
            <div class="flex items-center gap-15">
              <input data-calc-hw-name="${idx}" type="text" value="${esc(hw.name)}" placeholder="Название" class="input flex-1 min-w-0" style="min-height:36px; font-size:12px;" ${linked ? 'readonly' : ''} />
              <input data-calc-hw-qty="${idx}" type="number" inputmode="numeric" min="1" value="${hw.qty}" class="input" style="width:52px; min-height:36px; font-size:12px; text-align:center;" />
              <span class="text-11 text-muted">шт</span>
              <input data-calc-hw-price="${idx}" type="number" inputmode="numeric" min="0" value="${hw.price}" placeholder="₸" class="input text-right font-bold" style="width:82px; min-height:36px; font-size:12px;" />
            </div>
          </div>
        `;
      }).join('');
    }

    recalcTotals();
  }

  function recalcTotals() {
    const c = state.calc;
    let plasticCost = 0;
    let totalGramsUnit = 0;
    c.filaments.forEach(row => {
      const sp = state.spools.find(s => s.id === row.spoolId);
      const g = Math.max(0, Number(row.grams) || 0);
      totalGramsUnit += g;
      if (sp) plasticCost += g * spoolCostPerGram(sp);
    });
    const hwCost = c.hardware.reduce((sum, h) => sum + (Math.max(0, Number(h.qty) || 0) * Math.max(0, Number(h.price) || 0)), 0);
    const hoursVal = Math.max(0, Number(c.hours) || 0);
    const elecCost = hoursVal * Math.max(0, Number(c.hourRate) || 0);
    const amortCost = hoursVal * Math.max(0, Number(c.amortRate) || 0);
    const machineCost = elecCost + amortCost;
    const scrapPct = Number.isFinite(Number(c.scrapPct)) ? Math.max(0, Number(c.scrapPct)) : 0;
    const scrapFactor = 1 + (scrapPct / 100);
    const unitCost = (plasticCost + machineCost) * scrapFactor + hwCost;
    const qty = Math.max(1, Number(c.qty) || 1);
    const markup = Math.max(0, Number(c.markup) || 0);
    const sellUnit = unitCost * (1 + markup / 100);
    const batchCost = unitCost * qty;
    const batchProfit = (sellUnit - unitCost) * qty;

    document.getElementById('resPlastic').textContent = `${fmtNum(plasticCost)} ₸`;
    document.getElementById('resHw').textContent = `${fmtNum(hwCost)} ₸`;
    document.getElementById('resUnitCost').textContent = `${fmtNum(unitCost)} ₸`;
    document.getElementById('resSellPrice').textContent = `${fmtNum(sellUnit)} ₸`;
    document.getElementById('resBatchSummary').textContent =
      `Партия ${qty} шт.: ${fmtNum(totalGramsUnit * qty)} г · свет+аморт. ${fmtNum(machineCost * qty)} ₸ · себест. ${fmtNum(batchCost)} ₸ · брак ${scrapPct}% · прибыль +${fmtNum(batchProfit)} ₸`;
  }

  // --- Modals ---
  let modalLockBackdrop = false;
  let modalFormDirty = false;
  let modalEscWarnTs = 0;
  let modalPointerDownOnBackdrop = false;

  function nudgeModal() {
    const sheet = document.getElementById('modalContent');
    if (!sheet) return;
    sheet.classList.remove('modal-nudge');
    void sheet.offsetWidth;
    sheet.classList.add('modal-nudge');
  }

  function loadTransitDraft() {
    try {
      const raw = sessionStorage.getItem(TRANSIT_DRAFT_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      return (d && typeof d === 'object') ? d : null;
    } catch (e) {
      return null;
    }
  }

  function saveTransitDraft(draft) {
    try {
      sessionStorage.setItem(TRANSIT_DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {}
  }

  function clearTransitDraft() {
    try {
      sessionStorage.removeItem(TRANSIT_DRAFT_KEY);
    } catch (e) {}
  }

  function openModal({ title, bodyHtml, footHtml = '', lockBackdrop = null }) {
    const content = document.getElementById('modalContent');
    const hasForm = /<form\b/i.test(String(bodyHtml || ''));
    modalLockBackdrop = lockBackdrop !== null ? Boolean(lockBackdrop) : hasForm;
    modalFormDirty = false;
    modalEscWarnTs = 0;
    modalPointerDownOnBackdrop = false;
    content.classList.remove('modal-nudge');
    content.innerHTML = `
      <div class="modal-handle"></div>
      <div class="modal-head">
        <h3 class="modal-title truncate">${title}</h3>
        <button type="button" data-close-modal class="modal-close" aria-label="Закрыть">✕</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}
    `;
    document.getElementById('modalOverlay').classList.remove('hidden');
  }

  function closeModal() {
    modalLockBackdrop = false;
    modalFormDirty = false;
    modalEscWarnTs = 0;
    modalPointerDownOnBackdrop = false;
    document.getElementById('modalOverlay').classList.add('hidden');
  }

  function openConfirmModal(title, message, confirmLabel, onConfirm) {
    openModal({
      title: esc(title),
      bodyHtml: `<p class="text-sm" style="margin:0;">${esc(message)}</p>`,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline flex-1">Отмена</button>
        <button type="button" id="confirmOkBtn" class="btn btn-rose flex-1">${esc(confirmLabel)}</button>
      `
    });
    document.getElementById('confirmOkBtn').addEventListener('click', () => {
      closeModal();
      onConfirm();
    });
  }

  function openSpoolGroupModal(groupKey) {
    const spools = state.spools.filter(s => normKey(s.mat, s.finish, s.color) === groupKey);
    if (!spools.length) return;
    if (spools.length === 1) {
      openQuickSpoolModal(spools[0].id);
      return;
    }
    const first = spools[0];
    const totalNet = spools.reduce((acc, s) => acc + (Number(s.net) || 0), 0);
    const sf = shortFinish(first.finish);

    openModal({
      title: `${esc(first.color)} · ${esc(first.mat)}${sf ? ' ' + esc(sf) : ''} (×${spools.length})`,
      bodyHtml: `
        <div class="flex items-center justify-between gap-2" style="padding:10px; border-radius:12px; background:var(--surface-2);">
          <div class="flex items-center gap-2 min-w-0">
            <div class="swatch-box ${isTransparent(first) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(first.hex)};"></div>
            <div class="min-w-0">
              <div class="text-xs text-muted">Суммарно на складе (${spools.length} катуш.)</div>
              <div class="font-bold tabular" style="font-size:17px;">${fmtNum(totalNet)} г</div>
            </div>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${spools.map(s => `
            <div class="group-spool-row">
              <button type="button" data-grp-open="${esc(s.id)}" class="group-spool-main">
                <div class="flex items-center gap-15">
                  <span class="font-bold text-sm">${esc(s.id)}</span>
                  <span class="text-xs text-muted truncate">${esc(s.brand || 'Без бренда')}</span>
                </div>
                <div class="text-xs text-muted tabular" style="margin-top:2px;">
                  Остаток: <strong style="color:var(--text);">${fmtNum(s.net)} г</strong>${s.reserved > 0 ? ` · Резерв ${fmtNum(s.reserved)} г` : ''}
                </div>
              </button>
              <div class="flex items-center gap-15 shrink-0">
                <button type="button" data-grp-deduct="${esc(s.id)}" class="table-act" title="Списать">−г</button>
                <button type="button" data-grp-weigh="${esc(s.id)}" class="table-act weigh" title="Взвесить">⚖</button>
              </div>
            </div>
          `).join('')}
        </div>
      `,
      footHtml: `<button type="button" data-close-modal class="btn btn-outline btn-full">Закрыть</button>`
    });

    document.querySelectorAll('[data-grp-open]').forEach(btn => {
      btn.addEventListener('click', () => openQuickSpoolModal(btn.dataset.grpOpen));
    });
    document.querySelectorAll('[data-grp-deduct]').forEach(btn => {
      btn.addEventListener('click', () => openDeductModal(btn.dataset.grpDeduct));
    });
    document.querySelectorAll('[data-grp-weigh]').forEach(btn => {
      btn.addEventListener('click', () => openWeighModal(btn.dataset.grpWeigh));
    });
  }

  function openQuickSpoolModal(id) {
    const s = state.spools.find(x => x.id === id);
    if (!s) return;
    const pct = Math.max(0, Math.min(100, Math.round((s.net / (s.initial || 1000)) * 100)));
    const st = getSpoolStatus(s);
    const perGram = spoolCostPerGram(s).toFixed(2);

    openModal({
      title: `${esc(s.id)} · ${esc(s.color)}`,
      bodyHtml: `
        <div class="flex items-center justify-between gap-2" style="padding:10px; border-radius:12px; background:var(--surface-2);">
          <div class="flex items-center gap-2 min-w-0">
            <div class="swatch-box ${isTransparent(s) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(s.hex)};"></div>
            <div class="min-w-0">
              <div class="text-xs text-muted truncate">${esc(s.mat)} ${esc(s.finish)} · ${esc(s.brand)} · ${perGram} ₸/г</div>
              <div class="font-bold tabular" style="font-size:17px;">${fmtNum(s.net)} г <span class="text-xs text-muted" style="font-weight:400;">/ ${fmtNum(s.initial)} г (${pct}%)</span></div>
            </div>
          </div>
          <span class="badge badge-pill ${st.badge} shrink-0">${esc(st.label)}</span>
        </div>

        ${s.reserved > 0 ? `
          <div class="flex items-center justify-between gap-2" style="padding:8px 10px; border-radius:10px; background:var(--violet-soft); color:var(--violet-text); font-size:12px;">
            <span>В резерве: <strong>${fmtNum(s.reserved)} г</strong> (${spoolAvail(s) < 0 ? 'нехватка ' + fmtNum(Math.abs(spoolAvail(s))) + ' г' : 'свободно ' + fmtNum(spoolAvail(s)) + ' г'})</span>
            <button type="button" id="qClearReserveBtn" class="btn btn-sm btn-outline" style="min-height:28px; font-size:11px;">Снять резерв</button>
          </div>
        ` : ''}

        ${(s.flow || s.kFactor || s.lastDried || s.note) ? `
          <div class="text-xs text-muted" style="display:flex; flex-direction:column; gap:3px;">
            ${(s.flow || s.kFactor) ? `<div>Калибровка: <strong>Flow ${esc(s.flow || '—')}</strong> · <strong>K ${esc(s.kFactor || '—')}</strong></div>` : ''}
            ${s.lastDried ? `<div>Последняя сушка: <strong>${esc(s.lastDried)}</strong></div>` : ''}
            ${s.note ? `<div>Заметка: ${esc(s.note)}</div>` : ''}
          </div>
        ` : ''}

        <div>
          <div class="field-label">Быстрое списание в 1 тап (с отменой Undo):</div>
          <div class="quick-4">
            ${[25, 50, 100, 150].map(v => `<button type="button" data-instant-deduct="${v}" class="btn btn-soft">−${v} г</button>`).join('')}
          </div>
        </div>

        <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
          <button type="button" id="qDryNowBtn" class="btn btn-sm btn-outline">♨ Сушка сегодня</button>
        </div>
      `,
      footHtml: `
        <button id="qDeductBtn" type="button" class="btn btn-brand flex-1">− Списать</button>
        <button id="qWeighBtn" type="button" class="btn btn-emerald flex-1">⚖ Весы</button>
        <button id="qEditBtn" type="button" class="btn btn-outline">✎</button>
      `
    });

    const clearRes = document.getElementById('qClearReserveBtn');
    if (clearRes) {
      clearRes.addEventListener('click', () => {
        pushUndoSnapshot();
        s.reserved = 0;
        logAction('reserve', `${s.id} ${s.color}: резерв снят`);
        saveState();
        closeModal();
        renderActiveView();
        showToast('Резерв снят', true);
      });
    }

    document.querySelectorAll('[data-instant-deduct]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = Number(btn.dataset.instantDeduct) || 0;
        const actual = Math.min(s.net, g);
        const cost = actual * spoolCostPerGram(s);
        pushUndoSnapshot();
        s.net = Math.max(0, s.net - g);
        recordSpoolConsumption(s, actual);
        recordDailyFilamentUsage(s, actual, { costOverride: cost });
        let resNote = '';
        if (s.reserved > 0) {
          const dec = Math.min(s.reserved, actual);
          s.reserved = Math.max(0, s.reserved - actual);
          if (dec > 0) resNote = ` (из резерва −${dec} г)`;
        }
        logAction('deduct', `${s.id} ${s.color}: −${actual} г${resNote} (ост. ${s.net} г)`, { grams: actual, cost, mat: s.mat });
        saveState();
        closeModal();
        renderActiveView();
        showToast(`Списано ${actual} г${resNote} · Ост. ${fmtNum(s.net)} г`, true);
      });
    });

    document.getElementById('qDryNowBtn').addEventListener('click', () => {
      s.lastDried = todayIso();
      logAction('dry', `${s.id} ${s.color}: отмечена сушка`);
      saveState();
      closeModal();
      renderActiveView();
      showToast(`Сушка отмечена (${s.lastDried})`);
    });

    document.getElementById('qDeductBtn').addEventListener('click', () => openDeductModal(s.id));
    document.getElementById('qWeighBtn').addEventListener('click', () => openWeighModal(s.id));
    document.getElementById('qEditBtn').addEventListener('click', () => openSpoolFormModal(s.id));
  }

  function openDeductModal(id) {
    const s = state.spools.find(x => x.id === id);
    if (!s) return;
    openModal({
      title: `Списать · ${esc(s.id)} ${esc(s.color)}`,
      bodyHtml: `
        <form id="deductForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="text-xs text-muted">Сейчас на катушке: <strong>${fmtNum(s.net)} г</strong>${s.reserved > 0 ? ` (в резерве ${fmtNum(s.reserved)} г)` : ''}</div>
          <div>
            <label class="field-label" for="deductGrams">Расход из Bambu Studio (модель + сбросы AMS, г)</label>
            <input id="deductGrams" type="number" inputmode="numeric" min="1" required autofocus placeholder="Например, 125" class="input font-bold" style="font-size:16px;" />
          </div>
          <div class="quick-4">
            ${[25, 50, 100, 200].map(v => `<button type="button" data-quick-add="${v}" class="btn btn-sm btn-soft">+${v} г</button>`).join('')}
          </div>
          ${s.reserved > 0 ? `
            <label class="check-row">
              <input id="deductFromReserve" type="checkbox" checked />
              <span>Списать в счёт резерва (сейчас ${fmtNum(s.reserved)} г)</span>
            </label>
          ` : ''}
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="deductForm" class="btn btn-brand flex-1">Списать со склада</button>
      `
    });

    document.querySelectorAll('[data-quick-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('deductGrams');
        inp.value = (Number(inp.value) || 0) + Number(btn.dataset.quickAdd);
      });
    });

    document.getElementById('deductForm').addEventListener('submit', e => {
      e.preventDefault();
      const g = Math.max(0, Number(document.getElementById('deductGrams').value) || 0);
      if (!g) return;
      const actual = Math.min(s.net, g);
      const cost = actual * spoolCostPerGram(s);
      const useResEl = document.getElementById('deductFromReserve');
      const useRes = useResEl ? useResEl.checked : false;
      pushUndoSnapshot();
      s.net = Math.max(0, s.net - g);
      recordSpoolConsumption(s, actual);
      recordDailyFilamentUsage(s, actual, { costOverride: cost });
      let resNote = '';
      if (useRes && s.reserved > 0) {
        const dec = Math.min(s.reserved, actual);
        s.reserved = Math.max(0, s.reserved - actual);
        if (dec > 0) resNote = ` (резерв −${dec} г)`;
      }
      logAction('deduct', `${s.id} ${s.color}: −${actual} г${resNote} (ост. ${s.net} г)`, { grams: actual, cost, mat: s.mat });
      saveState();
      closeModal();
      renderActiveView();
      showToast(`Списано ${fmtNum(actual)} г${resNote} · Остаток ${fmtNum(s.net)} г`, true);
    });
  }

  function openWeighModal(id) {
    const s = state.spools.find(x => x.id === id);
    if (!s) return;
    const tareOptions = TARE_PRESETS.map(p => `<option value="${p.grams}" ${p.grams === s.tare ? 'selected' : ''}>${esc(p.label)}</option>`).join('');
    openModal({
      title: `⚖ Весы · ${esc(s.id)} ${esc(s.color)}`,
      bodyHtml: `
        <form id="weighForm" style="display:flex; flex-direction:column; gap:10px;">
          <div>
            <label class="field-label" for="weighGross">Вес на кухонных весах (брутто, г)</label>
            <input id="weighGross" type="number" inputmode="numeric" min="0" required autofocus value="${s.net + s.tare}" class="input font-bold" style="font-size:16px;" />
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="weighTarePreset">Пресет катушки</label>
              <select id="weighTarePreset" class="select">${tareOptions}</select>
            </div>
            <div>
              <label class="field-label" for="weighTareCustom">Тара вручную (г)</label>
              <input id="weighTareCustom" type="number" inputmode="numeric" min="0" value="${s.tare}" class="input font-bold" />
            </div>
          </div>
          <div id="weighPreviewBox" class="flex items-center justify-between gap-2 text-xs" style="padding:10px 12px; border-radius:11px; background:var(--emerald-soft); color:var(--emerald-text); flex-wrap:wrap;">
            <div>
              <div>Чистый остаток нетто:</div>
              <div id="weighDeltaLine" class="weigh-delta-line" style="opacity:0.9;">без изменений</div>
            </div>
            <strong id="weighPreview" class="tabular" style="font-size:16px;">${fmtNum(s.net)} г</strong>
          </div>
          ${s.lastUsed ? `<div class="text-11 text-muted">Последний учёт: <strong>${esc(s.lastUsed)}</strong>${daysSince(s.lastUsed) !== null ? ` (${daysSince(s.lastUsed)} дн. назад)` : ''}</div>` : ''}
          <div id="weighOverWarn" class="text-xs hidden" style="padding:8px 10px; border-radius:10px; background:rgba(245,158,11,0.14); color:#fbbf24; border:1px solid rgba(245,158,11,0.35);">
            ⚠ Расчётное нетто больше номинала (${fmtNum(s.initial)} г) — проверьте вес тары. Номинал изменён не будет.
          </div>
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="weighForm" class="btn btn-emerald flex-1">Обновить остаток</button>
      `
    });

    const grossEl = document.getElementById('weighGross');
    const presetEl = document.getElementById('weighTarePreset');
    const customEl = document.getElementById('weighTareCustom');
    const prevEl = document.getElementById('weighPreview');
    const deltaEl = document.getElementById('weighDeltaLine');
    const warnEl = document.getElementById('weighOverWarn');

    function updatePrev() {
      const net = Math.max(0, (Number(grossEl.value) || 0) - (Number(customEl.value) || 0));
      const diff = net - (Number(s.net) || 0);
      prevEl.textContent = `${fmtNum(net)} г`;
      if (deltaEl) {
        if (diff < 0) {
          const spentG = Math.abs(diff);
          const spentCost = Math.round(spentG * spoolCostPerGram(s));
          deltaEl.textContent = `Спишется в расход: −${fmtNum(spentG)} г (~${fmtNum(spentCost)} ₸)`;
        } else if (diff > 0) {
          deltaEl.textContent = `Корректировка вверх: +${fmtNum(diff)} г`;
        } else {
          deltaEl.textContent = 'без изменений';
        }
      }
      if (warnEl) warnEl.classList.toggle('hidden', net <= (Number(s.initial) || 1000));
    }
    presetEl.addEventListener('change', () => { customEl.value = presetEl.value; updatePrev(); });
    grossEl.addEventListener('input', updatePrev);
    customEl.addEventListener('input', updatePrev);
    grossEl.addEventListener('focus', () => { try { grossEl.select(); } catch (e) {} });
    setTimeout(() => { try { grossEl.focus(); grossEl.select(); } catch (e) {} }, 40);
    updatePrev();

    document.getElementById('weighForm').addEventListener('submit', e => {
      e.preventDefault();
      const tare = Math.max(0, Number(customEl.value) || 0);
      const net = Math.max(0, (Number(grossEl.value) || 0) - tare);
      pushUndoSnapshot();
      const prevNet = Number(s.net) || 0;
      const deltaConsumed = Math.max(0, prevNet - net);
      s.tare = tare;
      s.net = net;
      if (deltaConsumed > 0) {
        recordSpoolConsumption(s, deltaConsumed, { incrementPrints: true });
        recordDailyFilamentUsage(s, deltaConsumed);
      } else {
        s.lastUsed = todayIso();
        if (net > prevNet) {
          const reverted = recordDailyFilamentUsage(s, -(net - prevNet));
          if (reverted > 0) {
            const minImplied = Math.max(0, (Number(s.initial) || 1000) - net);
            s.totalConsumed = Math.max(minImplied, (Number(s.totalConsumed) || 0) - reverted);
          }
          clearDismissedDeficit(normKey(s.mat, s.finish, s.color));
        }
      }
      const weighMeta = deltaConsumed > 0
        ? { grams: deltaConsumed, cost: deltaConsumed * spoolCostPerGram(s), mat: s.mat }
        : {};
      const weighText = deltaConsumed > 0
        ? `${s.id} ${s.color}: весы −${deltaConsumed} г (ост. ${net} г)`
        : `${s.id} ${s.color}: калибровка → ${net} г нетто`;
      logAction('weigh', weighText, weighMeta);
      saveState();
      closeModal();
      renderActiveView();
      showToast(`Остаток обновлён: ${fmtNum(net)} г нетто`, true);
    });
  }

  function openArchiveSpoolModal(s, editArchiveItem = null) {
    const isEdit = Boolean(editArchiveItem);
    const src = editArchiveItem || s;
    if (!src) return;
    let selectedRating = Number(editArchiveItem?.rating) || 5;

    openModal({
      title: isEdit ? `Отзыв в архиве · ${esc(src.color)}` : `В архив · ${esc(src.id)} ${esc(src.color)}`,
      bodyHtml: `
        <form id="archiveSpoolForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="flex items-center gap-2" style="padding:10px; border-radius:12px; background:var(--surface-2);">
            <div class="swatch-box ${isTransparent(src) ? 'swatch-transparent' : ''}" style="background-color:${safeHex(src.hex)};"></div>
            <div class="min-w-0">
              <div class="text-sm font-bold truncate">${esc(src.color)} · ${esc(src.mat)} ${esc(src.finish)}</div>
              <div class="text-11 text-muted truncate">${esc(src.brand)} · ${fmtNum(src.price)} ₸ (${((Number(src.price) || 0) / Math.max(100, Number(src.initial) || 1000)).toFixed(2)} ₸/г)</div>
            </div>
          </div>

          <div>
            <div class="field-label">Оценка качества филамента</div>
            <div class="rating-row" id="archRatingRow">
              ${[1, 2, 3, 4, 5].map(n => `<button type="button" data-rate="${n}" class="rating-btn ${n === selectedRating ? 'active' : ''}">${n} ★</button>`).join('')}
            </div>
          </div>

          <div>
            <label class="field-label" for="archReview">Отзыв по печати (намотка, сушка, адгезия)</label>
            <textarea id="archReview" class="textarea" placeholder="Например: ровная намотка, отлично печатается, брать ещё">${esc(editArchiveItem?.review || '')}</textarea>
          </div>
          ${(!isEdit && (Number(s.net) || 0) > 0) ? `
            <label class="check-row">
              <input id="archDeductRem" type="checkbox" checked />
              <span>Списать остаток <strong>${fmtNum(s.net)} г</strong> в расход (чтобы графики и Google Таблица сходились)</span>
            </label>
          ` : ''}
          ${!isEdit ? `<div class="text-11 text-muted">Катушка уберётся со склада и сохранится в разделе «Склад → Архив» и на листе «Архив» в Google Таблице.</div>` : ''}
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="archiveSpoolForm" class="btn btn-brand flex-1">${isEdit ? 'Сохранить отзыв' : 'Перенести в архив'}</button>
      `
    });

    document.querySelectorAll('#archRatingRow [data-rate]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.dataset.rate) || 5;
        document.querySelectorAll('#archRatingRow [data-rate]').forEach(b => {
          b.classList.toggle('active', Number(b.dataset.rate) === selectedRating);
        });
      });
    });

    document.getElementById('archiveSpoolForm').addEventListener('submit', e => {
      e.preventDefault();
      const review = document.getElementById('archReview').value.trim();
      pushUndoSnapshot();
      if (!Array.isArray(state.archive)) state.archive = [];

      if (isEdit) {
        editArchiveItem.rating = selectedRating;
        editArchiveItem.review = review;
        logAction('edit', `Обновлён отзыв в архиве: ${editArchiveItem.brand} ${editArchiveItem.color} (${selectedRating}★)`);
        saveState();
        closeModal();
        renderActiveView();
        showToast('Отзыв в архиве обновлён', true);
        return;
      }

      const initial = Math.max(100, Number(s.initial) || 1000);
      const price = Math.max(0, Number(s.price) || 0);
      const remGrams = Math.max(0, Math.round(Number(s.net) || 0));
      const deductRemEl = document.getElementById('archDeductRem');
      const deductRem = remGrams > 0 && Boolean(deductRemEl && deductRemEl.checked);
      const spStat = getSpoolStats(s);
      let finalConsumed = spStat.consumed;
      if (deductRem) {
        const remCost = remGrams * spoolCostPerGram(s);
        recordDailyFilamentUsage(s, remGrams, { costOverride: remCost });
        logAction('deduct', `${s.id} ${s.color}: остаток при архивации −${remGrams} г`, {
          grams: remGrams,
          cost: remCost,
          mat: s.mat
        });
        finalConsumed = spStat.consumed + remGrams;
      }
      const finalAvgPerDay = spStat.daysActive >= 3 && finalConsumed > 0
        ? Number((finalConsumed / spStat.daysActive).toFixed(1))
        : spStat.gramsPerDay;
      const finalAvgPerPrint = spStat.prints > 0 ? Math.round(finalConsumed / spStat.prints) : spStat.avgPrint;
      state.archive.unshift({
        id: 'A-' + Date.now(),
        origId: s.id,
        mat: s.mat,
        finish: s.finish,
        color: s.color,
        hex: safeHex(s.hex),
        brand: s.brand,
        initial,
        price,
        costPerGram: Number((price / initial).toFixed(2)),
        flow: s.flow || '',
        kFactor: s.kFactor || '',
        note: s.note || '',
        rating: selectedRating,
        review,
        archivedAt: todayIso(),
        totalConsumed: finalConsumed,
        printCount: spStat.prints,
        daysUsed: spStat.daysActive,
        avgPerDay: finalAvgPerDay,
        avgPerPrint: finalAvgPerPrint,
        firstUsed: spStat.startIso,
        lastUsed: deductRem ? todayIso() : (s.lastUsed || todayIso())
      });
      state.spools = state.spools.filter(x => x.id !== s.id);
      logAction('archive', `В архив: ${s.id} ${s.brand} ${s.color} (${selectedRating}★${deductRem ? `, списано ${remGrams} г` : ''})`);
      saveState();
      closeModal();
      renderActiveView();
      showToast(`${s.color} (${s.brand}) перенесена в архив`, true);
    });
  }

  function openSpoolFormModal(editId = null, cloneFrom = null) {
    const s = editId ? state.spools.find(x => x.id === editId) : null;
    const src = s || cloneFrom;
    const defId = s ? s.id : nextSpoolId();

    openModal({
      title: s ? `Редактировать ${esc(s.id)}` : (cloneFrom ? 'Дубликат катушки' : 'Новая катушка на склад'),
      bodyHtml: `
        <form id="spoolForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="form-grid-3">
            <div>
              <label class="field-label" for="sfId">Код ID</label>
              <input id="sfId" type="text" value="${esc(defId)}" required class="input" />
            </div>
            <div>
              <label class="field-label" for="sfMat">Материал</label>
              <select id="sfMat" class="select">
                ${['PLA', 'PETG', 'TPU', 'ABS', 'ASA', 'PA'].map(m => `<option ${src?.mat === m ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="sfFinish">Фактура</label>
              <input id="sfFinish" type="text" value="${esc(src?.finish || 'Matte')}" class="input" />
            </div>
          </div>
          <div class="color-hex-row">
            <div>
              <label class="field-label" for="sfColor">Цвет</label>
              <input id="sfColor" type="text" required value="${esc(src?.color || '')}" placeholder="Например, Пастельный беж" class="input" />
            </div>
            <div>
              <label class="field-label" for="sfHex">HEX</label>
              <input id="sfHex" type="color" value="${safeHex(src?.hex, '#d94e1f')}" class="input" style="padding:3px; cursor:pointer;" />
            </div>
          </div>
          ${s ? `
            <label id="sfRenameSyncRow" class="check-row hidden">
              <input id="sfRenameSyncChk" type="checkbox" checked />
              <span id="sfRenameSyncText">Обновить название в корзине, «В пути», «Архиве» и истории</span>
            </label>
          ` : ''}
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="sfBrand">Бренд</label>
              <input id="sfBrand" type="text" value="${esc(src?.brand || 'KEXCELLED')}" class="input" />
            </div>
            <div>
              <label class="field-label" for="sfPrice">Цена катушки (₸)</label>
              <input id="sfPrice" type="number" inputmode="numeric" min="0" value="${src?.price ?? suggestFilamentPrice(src?.mat || 'PLA', src?.finish || 'Matte', src?.brand || 'KEXCELLED').price}" class="input" />
              <div id="sfPriceHint" class="price-hint-line hidden"></div>
            </div>
          </div>
          <div class="form-grid-4">
            <div>
              <label class="field-label" for="sfNet">Нетто (г)</label>
              <input id="sfNet" type="number" inputmode="numeric" min="0" value="${cloneFrom ? (cloneFrom.initial || 1000) : (src?.net ?? 1000)}" class="input" />
            </div>
            <div>
              <label class="field-label" for="sfRes">Резерв (г)</label>
              <input id="sfRes" type="number" inputmode="numeric" min="0" value="${cloneFrom ? 0 : (src?.reserved ?? 0)}" class="input" />
            </div>
            <div>
              <label class="field-label" for="sfTare">Тара (г)</label>
              <input id="sfTare" type="number" inputmode="numeric" min="0" value="${src?.tare ?? 200}" class="input" />
            </div>
            <div>
              <label class="field-label" for="sfMin">Порог (г)</label>
              <input id="sfMin" type="number" inputmode="numeric" min="0" value="${src?.min ?? 300}" class="input" />
            </div>
          </div>
          <div class="form-grid-3">
            <div>
              <label class="field-label" for="sfDried">Сушка (дата)</label>
              <input id="sfDried" type="date" value="${esc(src?.lastDried || '')}" class="input" style="font-size:12px;" />
            </div>
            <div>
              <label class="field-label" for="sfFlow">Flow Ratio</label>
              <input id="sfFlow" type="text" inputmode="decimal" value="${esc(src?.flow || '')}" placeholder="0.98" class="input" />
            </div>
            <div>
              <label class="field-label" for="sfK">K-factor</label>
              <input id="sfK" type="text" inputmode="decimal" value="${esc(src?.kFactor || '')}" placeholder="0.020" class="input" />
            </div>
          </div>
          <div>
            <label class="field-label" for="sfNote">Примечание</label>
            <input id="sfNote" type="text" value="${esc(src?.note || '')}" placeholder="Назначение / сопло" class="input" />
          </div>
        </form>
      `,
      footHtml: `
        ${s ? `<button id="sfDeleteBtn" type="button" class="btn btn-rose-soft" title="Удалить навсегда">✕</button><button id="sfArchiveBtn" type="button" class="btn btn-outline" title="Перенести в архив с оценкой бренда">📦 В архив</button><button id="sfCloneBtn" type="button" class="btn btn-outline">Дубль</button>` : '<button type="button" data-close-modal class="btn btn-outline">Отмена</button>'}
        <button type="submit" form="spoolForm" class="btn btn-brand flex-1">${s ? 'Сохранить' : 'Добавить'}</button>
      `
    });

    if (s) {
      document.getElementById('sfArchiveBtn').addEventListener('click', () => openArchiveSpoolModal(s));
      document.getElementById('sfCloneBtn').addEventListener('click', () => openSpoolFormModal(null, s));
      document.getElementById('sfDeleteBtn').addEventListener('click', () => {
        openConfirmModal('Удалить катушку?', `Катушка ${s.id} (${s.color}) будет удалена со склада.`, 'Удалить', () => {
          pushUndoSnapshot();
          state.spools = state.spools.filter(x => x.id !== s.id);
          logAction('delete', `Удалена катушка ${s.id} (${s.color})`);
          saveState();
          renderActiveView();
          showToast('Катушка удалена', true);
        });
      });

      const origKey = normKey(s.mat, s.finish, s.color);
      const hasOtherSameKey = state.spools.some(x => x.id !== s.id && normKey(x.mat, x.finish, x.color) === origKey);
      const renameRow = document.getElementById('sfRenameSyncRow');
      const renameChk = document.getElementById('sfRenameSyncChk');
      const renameTxt = document.getElementById('sfRenameSyncText');
      let renameChkTouched = false;
      if (renameChk) {
        renameChk.checked = !hasOtherSameKey;
        renameChk.addEventListener('change', () => { renameChkTouched = true; });
      }
      const updateRenameSyncHint = () => {
        if (!renameRow || !renameTxt || !renameChk) return;
        const curMat = document.getElementById('sfMat').value;
        const curFin = document.getElementById('sfFinish').value.trim() || 'Базовый';
        const curCol = document.getElementById('sfColor').value.trim();
        const curKey = normKey(curMat, curFin, curCol);
        if (!curCol || curKey === origKey) {
          renameRow.classList.add('hidden');
          return;
        }
        const refs = countLinkedColorRefs(origKey);
        if (refs.total <= 0) {
          renameRow.classList.add('hidden');
          return;
        }
        const parts = [];
        if (refs.buy > 0) parts.push(`Докупить (${refs.buy})`);
        if (refs.transit > 0) parts.push(`В пути (${refs.transit})`);
        if (refs.archive > 0) parts.push(`Архив (${refs.archive})`);
        if (refs.usageDays > 0) parts.push(`статистика (${refs.usageDays} дн.)`);
        if (!parts.length && refs.dismissed > 0) parts.push(`скрытые (${refs.dismissed})`);
        renameTxt.textContent = `Обновить название везде: ${parts.join(', ')}${hasOtherSameKey ? ' · на складе есть ещё катушка с прежним именем' : ''}`;
        if (!renameChkTouched) renameChk.checked = !hasOtherSameKey;
        renameRow.classList.remove('hidden');
      };
      ['sfMat', 'sfFinish', 'sfColor'].forEach(fid => {
        const el = document.getElementById(fid);
        el.addEventListener('input', updateRenameSyncHint);
        el.addEventListener('change', updateRenameSyncHint);
      });
    }

    if (!s) {
      let sfPriceManual = false;
      const sfPriceEl = document.getElementById('sfPrice');
      const sfHintEl = document.getElementById('sfPriceHint');
      const updateSfPrice = () => {
        if (sfPriceManual) return;
        const sug = suggestFilamentPrice(
          document.getElementById('sfMat').value,
          document.getElementById('sfFinish').value,
          document.getElementById('sfBrand').value
        );
        sfPriceEl.value = sug.price;
        if (sug.reason) {
          sfHintEl.textContent = `Цена по базе: ${sug.reason}`;
          sfHintEl.classList.remove('hidden');
        } else {
          sfHintEl.classList.add('hidden');
        }
      };
      sfPriceEl.addEventListener('input', () => { sfPriceManual = true; sfHintEl.classList.add('hidden'); });
      ['sfMat', 'sfFinish', 'sfBrand'].forEach(fid => {
        document.getElementById(fid).addEventListener('input', updateSfPrice);
        document.getElementById(fid).addEventListener('change', updateSfPrice);
      });
      if (!cloneFrom) updateSfPrice();
    }

    document.getElementById('spoolForm').addEventListener('submit', e => {
      e.preventDefault();
      const newId = document.getElementById('sfId').value.trim() || defId;
      const duplicate = state.spools.some(x => x.id === newId && (!s || x.id !== s.id));
      if (duplicate) {
        showToast(`ID "${newId}" уже занят — укажите уникальный код`);
        return;
      }
      const net = Math.max(0, Number(document.getElementById('sfNet').value) || 0);
      const initial = s ? Math.max(100, Number(s.initial) || 1000) : Math.max(1000, net);
      const obj = {
        id: newId,
        mat: document.getElementById('sfMat').value,
        finish: document.getElementById('sfFinish').value.trim() || 'Базовый',
        color: document.getElementById('sfColor').value.trim(),
        hex: safeHex(document.getElementById('sfHex').value),
        brand: document.getElementById('sfBrand').value.trim() || 'Склад',
        initial,
        net,
        reserved: Math.max(0, Number(document.getElementById('sfRes').value) || 0),
        tare: Math.max(0, Number(document.getElementById('sfTare').value) || 0),
        min: Math.max(0, Number(document.getElementById('sfMin').value) || 0),
        price: Math.max(0, Number(document.getElementById('sfPrice').value) || 0),
        lastDried: document.getElementById('sfDried').value,
        lastUsed: s ? (s.lastUsed || todayIso()) : todayIso(),
        createdAt: s ? (s.createdAt || todayIso()) : todayIso(),
        firstUsed: s ? (s.firstUsed || '') : '',
        totalConsumed: s ? (Number(s.totalConsumed) || 0) : 0,
        printCount: s ? (Number(s.printCount) || 0) : 0,
        flow: document.getElementById('sfFlow').value.trim(),
        kFactor: document.getElementById('sfK').value.trim(),
        note: document.getElementById('sfNote').value.trim()
      };
      pushUndoSnapshot();
      if (s) {
        if (s.id !== newId) {
          state.calc.filaments.forEach(f => { if (f.spoolId === s.id) f.spoolId = newId; });
          state.presets.forEach(p => {
            (p.filaments || []).forEach(f => { if (f.spoolId === s.id) f.spoolId = newId; });
          });
        }
        const prevSpoolRef = {
          mat: s.mat,
          finish: s.finish,
          color: s.color,
          hex: s.hex,
          initial: s.initial,
          price: s.price
        };
        const prevNet = Number(s.net) || 0;
        const prevImplied = Math.max(0, (Number(s.initial) || 1000) - prevNet);
        const deltaConsumed = Math.max(0, prevNet - obj.net);
        Object.assign(s, obj);
        if (deltaConsumed > 0) {
          s.totalConsumed = Math.max(Number(s.totalConsumed) || 0, prevImplied) + deltaConsumed;
          if (!s.firstUsed) s.firstUsed = s.createdAt || todayIso();
          s.lastUsed = todayIso();
          const editCost = deltaConsumed * spoolCostPerGram(s);
          recordDailyFilamentUsage(s, deltaConsumed, { costOverride: editCost });
          logAction('edit', `${obj.id} ${obj.color}: правка −${deltaConsumed} г (ост. ${obj.net} г)`, {
            grams: deltaConsumed,
            cost: editCost,
            mat: obj.mat
          });
        } else if (obj.net > prevNet) {
          const reverted = recordDailyFilamentUsage(prevSpoolRef, -(obj.net - prevNet));
          if (reverted > 0) {
            const minImplied = Math.max(0, (Number(s.initial) || 1000) - obj.net);
            s.totalConsumed = Math.max(minImplied, (Number(s.totalConsumed) || 0) - reverted);
          }
          clearDismissedDeficit(normKey(obj.mat, obj.finish, obj.color));
          logAction('edit', `Изменена ${obj.id} (${obj.color}, ост. ${obj.net} г)`);
        } else {
          logAction('edit', `Изменена ${obj.id} (${obj.color})`);
        }
        const renameChkEl = document.getElementById('sfRenameSyncChk');
        const oldRenameKey = normKey(prevSpoolRef.mat, prevSpoolRef.finish, prevSpoolRef.color);
        const newRenameKey = normKey(obj.mat, obj.finish, obj.color);
        var renamePropagated = 0;
        if (oldRenameKey !== newRenameKey && renameChkEl && renameChkEl.checked) {
          const res = propagateFilamentRename(prevSpoolRef, obj);
          renamePropagated = res.total;
        }
      } else {
        state.spools.unshift(obj);
        if (obj.net > 0) {
          recordDailyFilamentRestock(obj.mat, obj.net, obj.net * spoolCostPerGram(obj));
        }
        clearDismissedDeficit(normKey(obj.mat, obj.finish, obj.color));
        logAction('add', `Добавлена ${obj.id} (${obj.mat} ${obj.color}, ${obj.net} г)`);
      }
      saveState();
      closeModal();
      renderActiveView();
      const saveMsg = s
        ? (renamePropagated > 0 ? `Сохранено · обновлено связок: ${renamePropagated}` : 'Изменения сохранены')
        : `Катушка ${obj.id} добавлена`;
      showToast(saveMsg, true);
    });
  }

  function openAddBuyModal(editId = null) {
    const existing = (typeof editId === 'string' && editId) ? state.toBuy.find(x => x.id === editId) : null;
    let kind = normalizeItemKind(existing?.kind);
    const isHwInit = kind === 'hardware';
    const isPartInit = kind === 'part';
    const matOptions = ['PETG', 'PLA', 'TPU', 'ABS', 'ASA', 'PA'];
    const initMat = (!isHwInit && !isPartInit && existing?.mat) ? existing.mat : 'PETG';
    if (initMat && !matOptions.includes(initMat)) matOptions.unshift(initMat);

    const hwOptions = `<option value="">— Новая позиция —</option>` + state.hardware.map(h =>
      `<option value="${esc(h.id)}" ${isHwInit && existing?.hwId === h.id ? 'selected' : ''}>🔩 ${esc(h.name)} (ост. ${h.qty} шт.)</option>`
    ).join('');
    const partOptions = `<option value="">— Новая запчасть —</option>` + (state.parts || []).map(p =>
      `<option value="${esc(p.id)}" ${isPartInit && existing?.partId === p.id ? 'selected' : ''}>🔧 ${esc(p.name)} (ост. ${p.qty} шт.)</option>`
    ).join('');

    openModal({
      title: existing ? 'Редактировать позицию плана' : 'Добавить в план закупки',
      bodyHtml: `
        <form id="buyForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="seg-group" style="width:100%;">
            <button type="button" id="bfKindFil" class="seg-btn flex-1 ${kind === 'filament' ? 'active' : ''}" style="justify-content:center; padding:6px 4px;">Филамент</button>
            <button type="button" id="bfKindHw" class="seg-btn flex-1 ${kind === 'hardware' ? 'active' : ''}" style="justify-content:center; padding:6px 4px;">🔩 Фурн.</button>
            <button type="button" id="bfKindPart" class="seg-btn flex-1 ${kind === 'part' ? 'active' : ''}" style="justify-content:center; padding:6px 4px;">🔧 Запч.</button>
          </div>

          <div id="bfFilFields" class="${kind !== 'filament' ? 'hidden' : ''}" style="display:flex; flex-direction:column; gap:10px;">
            <div class="form-grid-3">
              <div>
                <label class="field-label" for="bfMat">Материал</label>
                <select id="bfMat" class="select">${matOptions.map(m => `<option ${initMat === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>
              </div>
              <div>
                <label class="field-label" for="bfFinish">Фактура</label>
                <input id="bfFinish" type="text" value="${esc(kind === 'filament' && existing ? (existing.finish || 'Базовый') : 'Matte')}" placeholder="Базовый / Matte" class="input" />
              </div>
              <div>
                <label class="field-label" for="bfHex">Цвет (палитра)</label>
                <input id="bfHex" type="color" value="${safeHex(kind === 'filament' && existing ? existing.hex : '#1f2937', '#1f2937')}" class="input" style="padding:3px;" />
              </div>
            </div>
            <div class="form-grid-2">
              <div>
                <label class="field-label" for="bfColor">Название цвета</label>
                <input id="bfColor" type="text" value="${esc(kind === 'filament' && existing ? (existing.color || '') : '')}" placeholder="Например, Чёрный" class="input" />
              </div>
              <div>
                <label class="field-label" for="bfBrand">Бренд / Производитель</label>
                <input id="bfBrand" type="text" value="${esc(kind === 'filament' && existing ? (existing.brand || '') : '')}" placeholder="Бренд (KEXCELLED)" class="input" />
              </div>
            </div>
          </div>

          <div id="bfHwFields" class="${kind !== 'hardware' ? 'hidden' : ''}" style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <label class="field-label" for="bfHwSelect">Выбрать со склада фурнитуры</label>
              <select id="bfHwSelect" class="select">${hwOptions}</select>
            </div>
            <input id="bfHwName" type="text" value="${esc(isHwInit && existing ? (existing.name || existing.color || '') : '')}" placeholder="Название фурнитуры (например, LED-модуль)" class="input" />
          </div>

          <div id="bfPartFields" class="${kind !== 'part' ? 'hidden' : ''}" style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <label class="field-label" for="bfPartSelect">Выбрать со склада запчастей</label>
              <select id="bfPartSelect" class="select">${partOptions}</select>
            </div>
            <div class="form-grid-2">
              <input id="bfPartName" type="text" value="${esc(isPartInit && existing ? (existing.name || existing.color || '') : '')}" placeholder="Сопло 0.4 мм, резак..." class="input" />
              <input id="bfPartCompat" type="text" value="${esc(isPartInit && existing ? (existing.compat || 'Все Bambu') : 'Все Bambu')}" placeholder="A1 / P1S / X1C" class="input" />
            </div>
          </div>

          <div class="form-grid-2">
            <div>
              <label class="field-label" for="bfPrio">Приоритет</label>
              <select id="bfPrio" class="select">
                <option value="high" ${existing?.priority === 'high' ? 'selected' : ''}>Срочно</option>
                <option value="med" ${existing?.priority !== 'high' ? 'selected' : ''}>По плану</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="bfPlatform">Площадка</label>
              <input id="bfPlatform" type="text" value="${esc(existing?.platform || 'Pinduoduo')}" list="platformHints" placeholder="Pinduoduo / Kaspi / Ozon" class="input" />
              <datalist id="platformHints">
                <option value="Pinduoduo"></option>
                <option value="Kaspi"></option>
                <option value="Ozon"></option>
                <option value="Wildberries"></option>
                <option value="Taobao"></option>
              </datalist>
            </div>
          </div>

          <input id="bfCn" type="text" value="${esc(existing?.cnQuery || '')}" placeholder="Поиск CN (для Pinduoduo / Taobao)" class="input" />
          <div class="form-grid-2">
            <div><label class="field-label" for="bfQty">Кол-во (шт.)</label><input id="bfQty" type="number" inputmode="numeric" min="1" value="${existing ? Math.max(1, Number(existing.qty) || 1) : 1}" class="input" /></div>
            <div><label class="field-label" for="bfPrice">Цена/шт (₸)</label><input id="bfPrice" type="number" inputmode="numeric" min="0" value="${existing ? Math.max(0, Number(existing.price) || 0) : 2200}" class="input" /><div id="bfPriceHint" class="price-hint-line hidden"></div></div>
          </div>
          <input id="bfNote" type="text" value="${esc(existing?.note || '')}" placeholder="Примечание / задача" class="input" />
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="buyForm" class="btn btn-brand flex-1">${existing ? 'Сохранить' : 'Добавить в список'}</button>
      `
    });

    function syncBuyKind() {
      document.getElementById('bfKindFil').classList.toggle('active', kind === 'filament');
      document.getElementById('bfKindHw').classList.toggle('active', kind === 'hardware');
      document.getElementById('bfKindPart').classList.toggle('active', kind === 'part');
      document.getElementById('bfFilFields').classList.toggle('hidden', kind !== 'filament');
      document.getElementById('bfHwFields').classList.toggle('hidden', kind !== 'hardware');
      document.getElementById('bfPartFields').classList.toggle('hidden', kind !== 'part');
    }

    document.getElementById('bfKindFil').addEventListener('click', () => { kind = 'filament'; syncBuyKind(); });
    document.getElementById('bfKindHw').addEventListener('click', () => {
      kind = 'hardware';
      syncBuyKind();
      if (!existing && Number(document.getElementById('bfQty').value) === 1) document.getElementById('bfQty').value = 10;
    });
    document.getElementById('bfKindPart').addEventListener('click', () => {
      kind = 'part';
      syncBuyKind();
      if (!existing && Number(document.getElementById('bfQty').value) === 1) document.getElementById('bfQty').value = 2;
    });

    let bfPriceManual = Boolean(existing);
    let bfPlatformManual = Boolean(existing);
    let bfHwNameManual = Boolean(existing && existing.kind === 'hardware' && existing.name);
    let bfPartNameManual = Boolean(existing && existing.kind === 'part' && existing.name);
    let bfPartCompatManual = Boolean(existing && existing.kind === 'part' && existing.compat);

    const bfPriceEl = document.getElementById('bfPrice');
    const bfHintEl = document.getElementById('bfPriceHint');
    const bfPlatformEl = document.getElementById('bfPlatform');
    const bfHwNameEl = document.getElementById('bfHwName');
    const bfPartNameEl = document.getElementById('bfPartName');
    const bfPartCompatEl = document.getElementById('bfPartCompat');

    bfPriceEl.addEventListener('input', () => { bfPriceManual = true; bfHintEl.classList.add('hidden'); });
    bfPlatformEl.addEventListener('input', () => { bfPlatformManual = true; });
    bfHwNameEl.addEventListener('input', () => { bfHwNameManual = Boolean(bfHwNameEl.value.trim()); });
    bfPartNameEl.addEventListener('input', () => { bfPartNameManual = Boolean(bfPartNameEl.value.trim()); });
    bfPartCompatEl.addEventListener('input', () => { bfPartCompatManual = Boolean(bfPartCompatEl.value.trim()); });

    document.getElementById('bfHwSelect').addEventListener('change', e => {
      const picked = state.hardware.find(x => x.id === e.target.value);
      if (!picked) { bfHintEl.classList.add('hidden'); return; }
      if (!bfHwNameManual || !bfHwNameEl.value.trim()) bfHwNameEl.value = picked.name;
      if (!bfPriceManual) {
        bfPriceEl.value = picked.price;
        bfHintEl.textContent = `Цена со склада: ${fmtNum(picked.price)} ₸`;
        bfHintEl.classList.remove('hidden');
      } else if ((Number(picked.price) || 0) > 0 && Number(bfPriceEl.value) !== Number(picked.price)) {
        bfHintEl.textContent = `На складе: ${fmtNum(picked.price)} ₸ · ваша цена сохранена`;
        bfHintEl.classList.remove('hidden');
      } else {
        bfHintEl.classList.add('hidden');
      }
      if (!bfPlatformManual || !bfPlatformEl.value.trim()) {
        bfPlatformEl.value = picked.platform || 'Pinduoduo';
      }
    });

    document.getElementById('bfPartSelect').addEventListener('change', e => {
      const picked = (state.parts || []).find(x => x.id === e.target.value);
      if (!picked) { bfHintEl.classList.add('hidden'); return; }
      if (!bfPartNameManual || !bfPartNameEl.value.trim()) bfPartNameEl.value = picked.name;
      if (!bfPartCompatManual || !bfPartCompatEl.value.trim()) bfPartCompatEl.value = picked.compat || 'Все Bambu';
      if (!bfPriceManual) {
        bfPriceEl.value = picked.price;
        bfHintEl.textContent = `Цена со склада: ${fmtNum(picked.price)} ₸`;
        bfHintEl.classList.remove('hidden');
      } else if ((Number(picked.price) || 0) > 0 && Number(bfPriceEl.value) !== Number(picked.price)) {
        bfHintEl.textContent = `На складе: ${fmtNum(picked.price)} ₸ · ваша цена сохранена`;
        bfHintEl.classList.remove('hidden');
      } else {
        bfHintEl.classList.add('hidden');
      }
      if (!bfPlatformManual || !bfPlatformEl.value.trim()) {
        bfPlatformEl.value = picked.platform || 'Pinduoduo';
      }
    });

    const updateBfPrice = () => {
      if (bfPriceManual || kind !== 'filament') return;
      const sug = suggestFilamentPrice(
        document.getElementById('bfMat').value,
        document.getElementById('bfFinish').value,
        document.getElementById('bfBrand').value
      );
      bfPriceEl.value = sug.price;
      if (sug.reason) {
        bfHintEl.textContent = `По базе: ${sug.reason}`;
        bfHintEl.classList.remove('hidden');
      } else {
        bfHintEl.classList.add('hidden');
      }
    };
    ['bfMat', 'bfFinish', 'bfBrand'].forEach(fid => {
      document.getElementById(fid).addEventListener('input', updateBfPrice);
      document.getElementById(fid).addEventListener('change', updateBfPrice);
    });
    if (!existing && kind === 'filament') updateBfPrice();

    document.getElementById('buyForm').addEventListener('submit', e => {
      e.preventDefault();
      let payload = null;
      if (kind === 'hardware') {
        const hwName = document.getElementById('bfHwName').value.trim();
        if (!hwName) { showToast('Укажите название фурнитуры'); return; }
        payload = {
          id: existing ? existing.id : ('B-' + Date.now()),
          kind: 'hardware',
          hwId: document.getElementById('bfHwSelect').value || '',
          partId: '',
          compat: '',
          name: hwName,
          priority: document.getElementById('bfPrio').value,
          platform: document.getElementById('bfPlatform').value.trim() || 'Pinduoduo',
          mat: 'HW',
          finish: '',
          color: hwName,
          hex: '#8b5cf6',
          brand: '',
          cnQuery: document.getElementById('bfCn').value.trim(),
          qty: Math.max(1, Math.round(Number(document.getElementById('bfQty').value) || 1)),
          price: Math.max(0, Number(document.getElementById('bfPrice').value) || 0),
          note: document.getElementById('bfNote').value.trim()
        };
      } else if (kind === 'part') {
        const partName = document.getElementById('bfPartName').value.trim();
        if (!partName) { showToast('Укажите название запчасти'); return; }
        payload = {
          id: existing ? existing.id : ('B-' + Date.now()),
          kind: 'part',
          hwId: '',
          partId: document.getElementById('bfPartSelect').value || '',
          compat: document.getElementById('bfPartCompat').value.trim() || 'Все Bambu',
          name: partName,
          priority: document.getElementById('bfPrio').value,
          platform: document.getElementById('bfPlatform').value.trim() || 'Pinduoduo',
          mat: 'PART',
          finish: '',
          color: partName,
          hex: '#14b8a6',
          brand: '',
          cnQuery: document.getElementById('bfCn').value.trim(),
          qty: Math.max(1, Math.round(Number(document.getElementById('bfQty').value) || 1)),
          price: Math.max(0, Number(document.getElementById('bfPrice').value) || 0),
          note: document.getElementById('bfNote').value.trim()
        };
      } else {
        const color = document.getElementById('bfColor').value.trim();
        if (!color) { showToast('Укажите цвет пластика'); return; }
        payload = {
          id: existing ? existing.id : ('B-' + Date.now()),
          kind: 'filament',
          hwId: '',
          partId: '',
          compat: '',
          name: '',
          priority: document.getElementById('bfPrio').value,
          platform: document.getElementById('bfPlatform').value.trim() || 'Pinduoduo',
          mat: document.getElementById('bfMat').value,
          finish: document.getElementById('bfFinish').value.trim() || 'Базовый',
          color,
          hex: safeHex(document.getElementById('bfHex').value),
          brand: document.getElementById('bfBrand').value.trim() || 'Pinduoduo',
          cnQuery: document.getElementById('bfCn').value.trim(),
          qty: Math.max(1, Math.round(Number(document.getElementById('bfQty').value) || 1)),
          price: Math.max(0, Number(document.getElementById('bfPrice').value) || 0),
          note: document.getElementById('bfNote').value.trim()
        };
      }
      pushUndoSnapshot();
      if (existing) {
        Object.assign(existing, payload);
      } else {
        state.toBuy.unshift(payload);
      }
      saveState();
      closeModal();
      renderActiveView();
      showToast(existing ? 'Позиция плана обновлена' : 'Добавлено в список закупки', true);
    });
  }

  function openHardwareFormModal(editId = null) {
    const h = editId ? state.hardware.find(x => x.id === editId) : null;
    const defId = h ? h.id : nextHwId();
    openModal({
      title: h ? `Фурнитура · ${esc(h.id)}` : 'Новая фурнитура на склад',
      bodyHtml: `
        <form id="hwForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="form-grid-3">
            <div>
              <label class="field-label" for="hfId">Код ID</label>
              <input id="hfId" type="text" value="${esc(defId)}" required class="input" />
            </div>
            <div style="grid-column:span 2;">
              <label class="field-label" for="hfName">Название</label>
              <input id="hfName" type="text" required value="${esc(h?.name || '')}" placeholder="Например, LED-модуль MH001" class="input" />
            </div>
          </div>
          <div class="form-grid-3">
            <div>
              <label class="field-label" for="hfQty">Остаток (шт.)</label>
              <input id="hfQty" type="number" inputmode="numeric" min="0" value="${h?.qty ?? 10}" class="input font-bold" />
            </div>
            <div>
              <label class="field-label" for="hfMin">Порог (шт.)</label>
              <input id="hfMin" type="number" inputmode="numeric" min="0" value="${h?.min ?? 5}" class="input" />
            </div>
            <div>
              <label class="field-label" for="hfPrice">Цена/шт (₸)</label>
              <input id="hfPrice" type="number" inputmode="numeric" min="0" value="${h?.price ?? 500}" class="input" />
            </div>
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="hfPlatform">Площадка</label>
              <input id="hfPlatform" type="text" value="${esc(h?.platform || 'Pinduoduo')}" placeholder="Pinduoduo / Kaspi / Ozon" class="input" />
            </div>
            <div>
              <label class="field-label" for="hfNote">Примечание</label>
              <input id="hfNote" type="text" value="${esc(h?.note || '')}" placeholder="Для каких изделий" class="input" />
            </div>
          </div>
        </form>
      `,
      footHtml: `
        ${h ? `<button id="hfDeleteBtn" type="button" class="btn btn-rose-soft">Удалить</button>` : '<button type="button" data-close-modal class="btn btn-outline">Отмена</button>'}
        <button type="submit" form="hwForm" class="btn btn-brand flex-1">${h ? 'Сохранить' : 'Добавить'}</button>
      `
    });

    if (h) {
      document.getElementById('hfDeleteBtn').addEventListener('click', () => {
        openConfirmModal('Удалить фурнитуру?', `Позиция «${h.name}» будет удалена со склада.`, 'Удалить', () => {
          pushUndoSnapshot();
          state.hardware = state.hardware.filter(x => x.id !== h.id);
          state.calc.hardware.forEach(row => { if (row.hwId === h.id) row.hwId = ''; });
          state.presets.forEach(p => { (p.hardware || []).forEach(row => { if (row.hwId === h.id) row.hwId = ''; }); });
          logAction('delete', `Удалена фурнитура ${h.id} (${h.name})`);
          saveState();
          renderActiveView();
          showToast('Фурнитура удалена', true);
        });
      });
    }

    document.getElementById('hwForm').addEventListener('submit', e => {
      e.preventDefault();
      const newId = document.getElementById('hfId').value.trim() || defId;
      const dup = state.hardware.some(x => x.id === newId && (!h || x.id !== h.id));
      if (dup) { showToast(`ID "${newId}" уже занят`); return; }
      const obj = {
        id: newId,
        name: document.getElementById('hfName').value.trim(),
        qty: Math.max(0, Math.round(Number(document.getElementById('hfQty').value) || 0)),
        min: Math.max(0, Math.round(Number(document.getElementById('hfMin').value) || 0)),
        price: Math.max(0, Number(document.getElementById('hfPrice').value) || 0),
        platform: document.getElementById('hfPlatform').value.trim() || 'Pinduoduo',
        note: document.getElementById('hfNote').value.trim()
      };
      pushUndoSnapshot();
      if (h) {
        const prevQty = Number(h.qty) || 0;
        const deltaQty = obj.qty - prevQty;
        if (h.id !== newId) {
          state.calc.hardware.forEach(row => { if (row.hwId === h.id) row.hwId = newId; });
          state.presets.forEach(p => { (p.hardware || []).forEach(row => { if (row.hwId === h.id) row.hwId = newId; }); });
          state.transit.forEach(t => { if (t.kind === 'hardware' && t.hwId === h.id) t.hwId = newId; });
        }
        Object.assign(h, obj);
        if (deltaQty < 0) {
          const usedQty = Math.abs(deltaQty);
          const usedCost = usedQty * (Number(obj.price) || 0);
          recordDailyHardwareUsage(usedQty, usedCost);
          logAction('edit', `Фурнитура ${obj.id} (${obj.name}): правка −${usedQty} шт. (ост. ${obj.qty} шт.)`, {
            cost: usedCost,
            mat: 'Фурнитура',
            hwQty: usedQty
          });
        } else if (deltaQty > 0) {
          recordDailyHardwareRestock(deltaQty * (Number(obj.price) || 0));
          clearDismissedDeficit('hw:' + obj.id);
          logAction('edit', `Фурнитура ${obj.id} (${obj.name}): +${deltaQty} шт. (ост. ${obj.qty} шт.)`);
        } else {
          logAction('edit', `Изменена фурнитура ${obj.id} (${obj.name})`);
        }
      } else {
        state.hardware.unshift(obj);
        if (obj.qty > 0 && obj.price > 0) recordDailyHardwareRestock(obj.qty * obj.price);
        clearDismissedDeficit('hw:' + obj.id);
        logAction('add', `Добавлена фурнитура ${obj.id} (${obj.name}, ${obj.qty} шт.)`);
      }
      saveState();
      closeModal();
      renderActiveView();
      showToast(h ? 'Фурнитура обновлена' : 'Фурнитура добавлена', true);
    });
  }

  function openHwRestockModal(id) {
    const h = state.hardware.find(x => x.id === id);
    if (!h) return;
    let priceMode = 'avg';
    openModal({
      title: `Пополнить · ${esc(h.name)}`,
      bodyHtml: `
        <form id="hwRestockForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="text-xs text-muted">Сейчас на складе: <strong>${fmtNum(h.qty)} шт.</strong> · ${fmtNum(h.price)} ₸/шт</div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="hrAddQty">Поступило (шт.)</label>
              <input id="hrAddQty" type="number" inputmode="numeric" min="1" required autofocus value="10" class="input font-bold" style="font-size:16px;" />
            </div>
            <div>
              <label class="field-label" for="hrAddPrice">Цена партии (₸/шт)</label>
              <input id="hrAddPrice" type="number" inputmode="numeric" min="0" value="${Number(h.price) || 0}" class="input font-bold" style="font-size:16px;" />
            </div>
          </div>
          <div class="quick-4">
            ${[5, 10, 20, 50].map(v => `<button type="button" data-hr-add="${v}" class="btn btn-sm btn-soft">+${v}</button>`).join('')}
          </div>
          <div id="hrPriceModeBox" class="price-mode-box hidden">
            <div class="field-label" style="margin:0;">Цена на складе после пополнения</div>
            <div class="seg-group" style="width:100%;">
              <button type="button" id="hrPriceAvgBtn" class="seg-btn flex-1 active" style="justify-content:center;">Средняя</button>
              <button type="button" id="hrPriceNewBtn" class="seg-btn flex-1" style="justify-content:center;">Новая</button>
            </div>
            <div id="hrPriceSummary" class="price-mode-summary tabular"></div>
          </div>
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="hwRestockForm" class="btn btn-emerald flex-1">Добавить на склад</button>
      `
    });
    const qtyEl = document.getElementById('hrAddQty');
    const priceEl = document.getElementById('hrAddPrice');
    const boxEl = document.getElementById('hrPriceModeBox');
    const avgBtn = document.getElementById('hrPriceAvgBtn');
    const newBtn = document.getElementById('hrPriceNewBtn');
    const sumEl = document.getElementById('hrPriceSummary');

    const updatePreview = () => {
      const add = Math.max(1, Math.round(Number(qtyEl.value) || 0));
      const np = Math.max(0, Number(priceEl.value) || 0);
      const oldQ = Math.max(0, Number(h.qty) || 0);
      const oldP = Math.max(0, Number(h.price) || 0);
      const showToggle = oldQ > 0 && oldP > 0 && np > 0 && np !== oldP;
      boxEl.classList.toggle('hidden', !showToggle);
      if (!showToggle) return;
      const avgP = calcWeightedUnitPrice(oldQ, oldP, add, np);
      const resP = priceMode === 'avg' ? avgP : np;
      const totalQ = oldQ + add;
      avgBtn.textContent = `Средняя: ${fmtNum(avgP)} ₸`;
      newBtn.textContent = `Новая: ${fmtNum(np)} ₸`;
      avgBtn.classList.toggle('active', priceMode === 'avg');
      newBtn.classList.toggle('active', priceMode === 'new');
      sumEl.innerHTML = `<span>Итог на складе: <strong>${fmtNum(totalQ)} шт. × ${fmtNum(resP)} ₸</strong></span><strong>${fmtNum(totalQ * resP)} ₸</strong>`;
    };

    avgBtn.addEventListener('click', () => { priceMode = 'avg'; updatePreview(); });
    newBtn.addEventListener('click', () => { priceMode = 'new'; updatePreview(); });
    qtyEl.addEventListener('input', updatePreview);
    priceEl.addEventListener('input', updatePreview);
    document.querySelectorAll('[data-hr-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        qtyEl.value = Number(btn.dataset.hrAdd);
        updatePreview();
      });
    });
    updatePreview();

    document.getElementById('hwRestockForm').addEventListener('submit', e => {
      e.preventDefault();
      const add = Math.max(1, Math.round(Number(qtyEl.value) || 0));
      const np = Math.max(0, Number(priceEl.value) || 0);
      const oldQ = Math.max(0, Number(h.qty) || 0);
      const oldP = Math.max(0, Number(h.price) || 0);
      pushUndoSnapshot();
      const finalPrice = np > 0
        ? (priceMode === 'avg' && oldQ > 0 && oldP > 0 ? calcWeightedUnitPrice(oldQ, oldP, add, np) : np)
        : oldP;
      h.qty = oldQ + add;
      h.price = finalPrice;
      recordDailyHardwareRestock(add * (np > 0 ? np : oldP));
      clearDismissedDeficit('hw:' + h.id);
      logAction('receive', `Фурнитура ${h.name}: +${add} шт. (стало ${h.qty} шт., ${fmtNum(finalPrice)} ₸/шт)`);
      saveState();
      closeModal();
      renderActiveView();
      showToast(`+${add} шт. · ${h.qty} шт. по ${fmtNum(finalPrice)} ₸`, true);
    });
  }

  function openOrderToTransitModal(prefill = null, removeBuyId = null, editId = null) {
    const today = todayIso();
    const isEdit = Boolean(editId);
    const isNewBlank = !isEdit && !prefill && !removeBuyId;
    const restoredDraft = isNewBlank ? loadTransitDraft() : null;
    const initData = prefill || restoredDraft;
    let kind = normalizeItemKind(initData?.kind);
    const hwOptions = `<option value="">— Новая позиция —</option>` + state.hardware.map(h =>
      `<option value="${esc(h.id)}" ${kind === 'hardware' && initData?.hwId === h.id ? 'selected' : ''}>🔩 ${esc(h.name)} (ост. ${h.qty} шт.)</option>`
    ).join('');
    const partOptions = `<option value="">— Новая запчасть —</option>` + (state.parts || []).map(p =>
      `<option value="${esc(p.id)}" ${kind === 'part' && initData?.partId === p.id ? 'selected' : ''}>🔧 ${esc(p.name)} (ост. ${p.qty} шт.)</option>`
    ).join('');

    openModal({
      title: isEdit ? 'Редактировать заказ в пути' : 'Оформлен заказ → В пути',
      lockBackdrop: true,
      bodyHtml: `
        <form id="transitForm" style="display:flex; flex-direction:column; gap:10px;">
          ${restoredDraft ? `
            <div id="tfDraftBanner" class="draft-banner">
              <span>Восстановлен несохранённый черновик</span>
              <button id="tfClearDraftBtn" type="button" class="btn btn-xs btn-outline" style="min-height:26px; padding:2px 8px; font-size:11px;">Очистить</button>
            </div>
          ` : ''}
          <div class="seg-group" style="width:100%;">
            <button type="button" id="tfKindFil" class="seg-btn flex-1 ${kind === 'filament' ? 'active' : ''}" style="justify-content:center; padding:6px 4px;">Филамент</button>
            <button type="button" id="tfKindHw" class="seg-btn flex-1 ${kind === 'hardware' ? 'active' : ''}" style="justify-content:center; padding:6px 4px;">🔩 Фурн.</button>
            <button type="button" id="tfKindPart" class="seg-btn flex-1 ${kind === 'part' ? 'active' : ''}" style="justify-content:center; padding:6px 4px;">🔧 Запч.</button>
          </div>

          <div id="tfFilFields" class="${kind !== 'filament' ? 'hidden' : ''}" style="display:flex; flex-direction:column; gap:10px;">
            <div class="form-grid-3">
              <div>
                <label class="field-label" for="tfMat">Материал</label>
                <select id="tfMat" class="select">
                  ${['PETG', 'PLA', 'TPU', 'ABS', 'ASA', 'PA'].map(m => `<option ${initData?.mat === m ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="field-label" for="tfFinish">Фактура</label>
                <input id="tfFinish" type="text" value="${esc(initData?.finish || 'Базовый')}" placeholder="Базовый / Matte" class="input" />
              </div>
              <div>
                <label class="field-label" for="tfHex">Цвет (палитра)</label>
                <input id="tfHex" type="color" value="${safeHex(initData?.hex, '#38bdf8')}" class="input" style="padding:3px;" />
              </div>
            </div>
            <div class="form-grid-2">
              <div>
                <label class="field-label" for="tfColor">Название цвета</label>
                <input id="tfColor" type="text" value="${esc(kind === 'filament' ? (initData?.color || '') : '')}" placeholder="Например, Чёрный" class="input" />
              </div>
              <div>
                <label class="field-label" for="tfBrand">Бренд / Производитель</label>
                <input id="tfBrand" type="text" value="${esc(initData?.brand || 'Lan Bo Da Yin')}" placeholder="Бренд / Магазин" class="input" />
              </div>
            </div>
          </div>

          <div id="tfHwFields" class="${kind !== 'hardware' ? 'hidden' : ''}" style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <label class="field-label" for="tfHwSelect">Привязать к складу фурнитуры</label>
              <select id="tfHwSelect" class="select">${hwOptions}</select>
            </div>
            <input id="tfHwName" type="text" value="${esc(kind === 'hardware' ? (initData?.name || '') : '')}" placeholder="Название фурнитуры (например, LED-модуль MH001)" class="input" />
          </div>

          <div id="tfPartFields" class="${kind !== 'part' ? 'hidden' : ''}" style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <label class="field-label" for="tfPartSelect">Привязать к складу запчастей</label>
              <select id="tfPartSelect" class="select">${partOptions}</select>
            </div>
            <div class="form-grid-2">
              <input id="tfPartName" type="text" value="${esc(kind === 'part' ? (initData?.name || '') : '')}" placeholder="Сопло 0.4 мм, резак, PTFE..." class="input" />
              <input id="tfPartCompat" type="text" value="${esc(kind === 'part' ? (initData?.compat || 'Все Bambu') : 'Все Bambu')}" placeholder="A1 / P1S / X1C" class="input" />
            </div>
          </div>

          <div id="tfNumGrid" class="${isNonFilamentKind(kind) ? 'form-grid-2' : 'form-grid-3'}">
            <div><label class="field-label" for="tfQty">Шт.</label><input id="tfQty" type="number" inputmode="numeric" min="1" value="${initData?.qty || (kind === 'hardware' ? 10 : (kind === 'part' ? 2 : 1))}" class="input" /></div>
            <div id="tfGramsWrap" class="${isNonFilamentKind(kind) ? 'hidden' : ''}"><label class="field-label" for="tfGrams">Вес/шт (г)</label><input id="tfGrams" type="number" inputmode="numeric" min="100" value="${initData?.gramsPerRoll || 1000}" class="input" /></div>
            <div><label class="field-label" for="tfPrice">Цена/шт (₸)</label><input id="tfPrice" type="number" inputmode="numeric" min="0" value="${initData?.price ?? suggestFilamentPrice(initData?.mat || 'PETG', initData?.finish || 'Базовый', initData?.brand || 'Lan Bo Da Yin').price}" class="input" /><div id="tfPriceHint" class="price-hint-line hidden"></div></div>
          </div>
          <div class="form-grid-2">
            <div><label class="field-label" for="tfPlatform">Площадка</label><input id="tfPlatform" type="text" value="${esc(initData?.platform || 'Pinduoduo')}" placeholder="Pinduoduo / Ozon / Kaspi" class="input" /></div>
            <div><label class="field-label" for="tfEta">Ожидаемая дата (ETA)</label><input id="tfEta" type="date" value="${esc(initData?.eta || today)}" class="input" /></div>
          </div>
          <div>
            <label class="field-label" for="tfTrack">Трек-номер (для копирования в 1 тап)</label>
            <input id="tfTrack" type="text" value="${esc(initData?.track || '')}" placeholder="Например, YT88123456789" class="input" />
          </div>
          <input id="tfNote" type="text" value="${esc(initData?.note || '')}" placeholder="Комментарий к доставке" class="input" />
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="transitForm" class="btn btn-sky flex-1">${isEdit ? 'Сохранить' : 'Перевести в «В пути»'}</button>
      `
    });

    let tfPriceManual = Boolean(isEdit || (prefill && prefill.price != null) || (restoredDraft && restoredDraft.priceManual));
    let tfPlatformManual = Boolean(isEdit || (prefill && prefill.platform) || (restoredDraft && restoredDraft.platformManual));
    let tfHwNameManual = Boolean(isEdit || (prefill && prefill.kind === 'hardware' && prefill.name) || (restoredDraft && restoredDraft.kind === 'hardware' && restoredDraft.name));
    let tfPartNameManual = Boolean(isEdit || (prefill && prefill.kind === 'part' && prefill.name) || (restoredDraft && restoredDraft.kind === 'part' && restoredDraft.name));
    let tfPartCompatManual = Boolean(isEdit || (prefill && prefill.kind === 'part' && prefill.compat) || (restoredDraft && restoredDraft.kind === 'part' && restoredDraft.compat));

    const persistDraftIfNeeded = () => {
      if (!isNewBlank) return;
      const draft = {
        kind,
        mat: document.getElementById('tfMat').value,
        finish: document.getElementById('tfFinish').value,
        hex: document.getElementById('tfHex').value,
        color: document.getElementById('tfColor').value,
        brand: document.getElementById('tfBrand').value,
        hwId: document.getElementById('tfHwSelect').value,
        partId: document.getElementById('tfPartSelect').value,
        compat: document.getElementById('tfPartCompat').value,
        name: kind === 'part' ? document.getElementById('tfPartName').value : document.getElementById('tfHwName').value,
        qty: document.getElementById('tfQty').value,
        gramsPerRoll: document.getElementById('tfGrams').value,
        price: document.getElementById('tfPrice').value,
        priceManual: tfPriceManual,
        platformManual: tfPlatformManual,
        platform: document.getElementById('tfPlatform').value,
        eta: document.getElementById('tfEta').value,
        track: document.getElementById('tfTrack').value,
        note: document.getElementById('tfNote').value
      };
      const hasMeaningful = Boolean(
        draft.color.trim() ||
        draft.name.trim() ||
        draft.track.trim() ||
        draft.note.trim() ||
        isNonFilamentKind(draft.kind) ||
        draft.priceManual ||
        (draft.eta && draft.eta !== today)
      );
      if (hasMeaningful) saveTransitDraft(draft);
      else clearTransitDraft();
    };

    const clearDraftBtn = document.getElementById('tfClearDraftBtn');
    if (clearDraftBtn) {
      clearDraftBtn.addEventListener('click', () => {
        clearTransitDraft();
        openOrderToTransitModal(null, null, null);
        showToast('Черновик очищен');
      });
    }

    function syncKindUI() {
      const isNonFil = isNonFilamentKind(kind);
      document.getElementById('tfKindFil').classList.toggle('active', kind === 'filament');
      document.getElementById('tfKindHw').classList.toggle('active', kind === 'hardware');
      document.getElementById('tfKindPart').classList.toggle('active', kind === 'part');
      document.getElementById('tfFilFields').classList.toggle('hidden', kind !== 'filament');
      document.getElementById('tfHwFields').classList.toggle('hidden', kind !== 'hardware');
      document.getElementById('tfPartFields').classList.toggle('hidden', kind !== 'part');
      document.getElementById('tfGramsWrap').classList.toggle('hidden', isNonFil);
      document.getElementById('tfNumGrid').className = isNonFil ? 'form-grid-2' : 'form-grid-3';
    }

    document.getElementById('tfKindFil').addEventListener('click', () => { kind = 'filament'; syncKindUI(); persistDraftIfNeeded(); });
    document.getElementById('tfKindHw').addEventListener('click', () => { kind = 'hardware'; syncKindUI(); persistDraftIfNeeded(); });
    document.getElementById('tfKindPart').addEventListener('click', () => { kind = 'part'; syncKindUI(); persistDraftIfNeeded(); });

    const tfPriceEl = document.getElementById('tfPrice');
    const tfHintEl = document.getElementById('tfPriceHint');
    const tfPlatformEl = document.getElementById('tfPlatform');
    const tfHwNameEl = document.getElementById('tfHwName');
    const tfPartNameEl = document.getElementById('tfPartName');
    const tfPartCompatEl = document.getElementById('tfPartCompat');

    tfPriceEl.addEventListener('input', () => { tfPriceManual = true; tfHintEl.classList.add('hidden'); });
    tfPlatformEl.addEventListener('input', () => { tfPlatformManual = true; });
    tfHwNameEl.addEventListener('input', () => { tfHwNameManual = Boolean(tfHwNameEl.value.trim()); });
    tfPartNameEl.addEventListener('input', () => { tfPartNameManual = Boolean(tfPartNameEl.value.trim()); });
    tfPartCompatEl.addEventListener('input', () => { tfPartCompatManual = Boolean(tfPartCompatEl.value.trim()); });

    document.getElementById('tfHwSelect').addEventListener('change', e => {
      const picked = state.hardware.find(x => x.id === e.target.value);
      if (!picked) {
        tfHintEl.classList.add('hidden');
        persistDraftIfNeeded();
        return;
      }
      if (!tfHwNameManual || !tfHwNameEl.value.trim()) tfHwNameEl.value = picked.name;
      if (!tfPriceManual) {
        tfPriceEl.value = picked.price;
        tfHintEl.textContent = `Цена со склада: ${fmtNum(picked.price)} ₸`;
        tfHintEl.classList.remove('hidden');
      } else if ((Number(picked.price) || 0) > 0 && Number(tfPriceEl.value) !== Number(picked.price)) {
        tfHintEl.textContent = `На складе: ${fmtNum(picked.price)} ₸ · ваша цена сохранена`;
        tfHintEl.classList.remove('hidden');
      } else {
        tfHintEl.classList.add('hidden');
      }
      if (!tfPlatformManual || !tfPlatformEl.value.trim()) {
        tfPlatformEl.value = picked.platform || 'Pinduoduo';
      }
      persistDraftIfNeeded();
    });

    document.getElementById('tfPartSelect').addEventListener('change', e => {
      const picked = (state.parts || []).find(x => x.id === e.target.value);
      if (!picked) {
        tfHintEl.classList.add('hidden');
        persistDraftIfNeeded();
        return;
      }
      if (!tfPartNameManual || !tfPartNameEl.value.trim()) tfPartNameEl.value = picked.name;
      if (!tfPartCompatManual || !tfPartCompatEl.value.trim()) tfPartCompatEl.value = picked.compat || 'Все Bambu';
      if (!tfPriceManual) {
        tfPriceEl.value = picked.price;
        tfHintEl.textContent = `Цена со склада: ${fmtNum(picked.price)} ₸`;
        tfHintEl.classList.remove('hidden');
      } else if ((Number(picked.price) || 0) > 0 && Number(tfPriceEl.value) !== Number(picked.price)) {
        tfHintEl.textContent = `На складе: ${fmtNum(picked.price)} ₸ · ваша цена сохранена`;
        tfHintEl.classList.remove('hidden');
      } else {
        tfHintEl.classList.add('hidden');
      }
      if (!tfPlatformManual || !tfPlatformEl.value.trim()) {
        tfPlatformEl.value = picked.platform || 'Pinduoduo';
      }
      persistDraftIfNeeded();
    });

    if (!isEdit) {
      const updateTfPrice = () => {
        if (tfPriceManual || kind !== 'filament') return;
        const sug = suggestFilamentPrice(
          document.getElementById('tfMat').value,
          document.getElementById('tfFinish').value,
          document.getElementById('tfBrand').value
        );
        tfPriceEl.value = sug.price;
        if (sug.reason) {
          tfHintEl.textContent = `По базе: ${sug.reason}`;
          tfHintEl.classList.remove('hidden');
        } else {
          tfHintEl.classList.add('hidden');
        }
      };
      ['tfMat', 'tfFinish', 'tfBrand'].forEach(fid => {
        document.getElementById(fid).addEventListener('input', updateTfPrice);
        document.getElementById(fid).addEventListener('change', updateTfPrice);
      });
      if (!tfPriceManual && kind === 'filament') updateTfPrice();
    }

    const transitFormEl = document.getElementById('transitForm');
    if (isNewBlank) {
      transitFormEl.addEventListener('input', persistDraftIfNeeded);
      transitFormEl.addEventListener('change', persistDraftIfNeeded);
    }

    transitFormEl.addEventListener('submit', e => {
      e.preventDefault();
      const existing = isEdit ? state.transit.find(x => x.id === editId) : null;
      let payload = null;
      if (kind === 'hardware') {
        const hwName = document.getElementById('tfHwName').value.trim();
        if (!hwName) { showToast('Укажите название фурнитуры'); return; }
        payload = {
          id: existing ? existing.id : ('T-' + Date.now()),
          kind: 'hardware',
          hwId: document.getElementById('tfHwSelect').value || '',
          partId: '',
          compat: '',
          name: hwName,
          date: existing ? existing.date : today,
          mat: 'HW',
          finish: '',
          color: hwName,
          hex: '#8b5cf6',
          brand: document.getElementById('tfPlatform').value.trim() || 'Pinduoduo',
          qty: Math.max(1, Math.round(Number(document.getElementById('tfQty').value) || 1)),
          gramsPerRoll: 0,
          price: Math.max(0, Number(document.getElementById('tfPrice').value) || 0),
          platform: document.getElementById('tfPlatform').value.trim() || 'Pinduoduo',
          track: document.getElementById('tfTrack').value.trim(),
          eta: document.getElementById('tfEta').value,
          note: document.getElementById('tfNote').value.trim()
        };
      } else if (kind === 'part') {
        const partName = document.getElementById('tfPartName').value.trim();
        if (!partName) { showToast('Укажите название запчасти'); return; }
        payload = {
          id: existing ? existing.id : ('T-' + Date.now()),
          kind: 'part',
          hwId: '',
          partId: document.getElementById('tfPartSelect').value || '',
          compat: document.getElementById('tfPartCompat').value.trim() || 'Все Bambu',
          name: partName,
          date: existing ? existing.date : today,
          mat: 'PART',
          finish: '',
          color: partName,
          hex: '#14b8a6',
          brand: document.getElementById('tfPlatform').value.trim() || 'Pinduoduo',
          qty: Math.max(1, Math.round(Number(document.getElementById('tfQty').value) || 1)),
          gramsPerRoll: 0,
          price: Math.max(0, Number(document.getElementById('tfPrice').value) || 0),
          platform: document.getElementById('tfPlatform').value.trim() || 'Pinduoduo',
          track: document.getElementById('tfTrack').value.trim(),
          eta: document.getElementById('tfEta').value,
          note: document.getElementById('tfNote').value.trim()
        };
      } else {
        const color = document.getElementById('tfColor').value.trim();
        if (!color) { showToast('Укажите цвет пластика'); return; }
        payload = {
          id: existing ? existing.id : ('T-' + Date.now()),
          kind: 'filament',
          hwId: '',
          partId: '',
          compat: '',
          name: '',
          date: existing ? existing.date : today,
          mat: document.getElementById('tfMat').value,
          finish: document.getElementById('tfFinish').value.trim() || 'Базовый',
          color,
          hex: safeHex(document.getElementById('tfHex').value, '#38bdf8'),
          brand: document.getElementById('tfBrand').value.trim() || 'Pinduoduo',
          qty: Math.max(1, Math.round(Number(document.getElementById('tfQty').value) || 1)),
          gramsPerRoll: Math.max(100, Number(document.getElementById('tfGrams').value) || 1000),
          price: Math.max(0, Number(document.getElementById('tfPrice').value) || 0),
          platform: document.getElementById('tfPlatform').value.trim() || 'Pinduoduo',
          track: document.getElementById('tfTrack').value.trim(),
          eta: document.getElementById('tfEta').value,
          note: document.getElementById('tfNote').value.trim()
        };
      }
      pushUndoSnapshot();
      if (existing) {
        Object.assign(existing, payload);
      } else {
        state.transit.unshift(payload);
        if (removeBuyId) state.toBuy = state.toBuy.filter(x => x.id !== removeBuyId);
        clearTransitDraft();
      }
      saveState();
      closeModal();
      activeTab = 'transit';
      renderActiveView();
      showToast(existing ? 'Заказ обновлён' : 'Заказ добавлен в «В пути»', true);
    });
  }

  function openReceiveModal(transitId) {
    const t = state.transit.find(x => x.id === transitId);
    if (!t) return;

    if (t.kind === 'part') {
      const partsArr = Array.isArray(state.parts) ? state.parts : [];
      const existingPart = (t.partId ? partsArr.find(p => p.id === t.partId) : null)
        || partsArr.find(p => normPart(p.name) === normPart(t.name))
        || null;
      const oldQty = existingPart ? Math.max(0, Number(existingPart.qty) || 0) : 0;
      const oldPrice = existingPart ? Math.max(0, Number(existingPart.price) || 0) : 0;
      const newPrice = Math.max(0, Number(t.price) || 0);
      const needsPriceChoice = Boolean(existingPart && oldQty > 0 && oldPrice > 0 && newPrice > 0 && oldPrice !== newPrice);
      let priceMode = 'avg';

      openModal({
        title: 'Приёмка запчасти на склад',
        bodyHtml: `
          <form id="receivePartForm" style="display:flex; flex-direction:column; gap:10px;">
            <div class="text-xs">🔧 <strong>${esc(t.name)}</strong>${t.compat ? ` (${esc(t.compat)})` : ''} · в заказе ${t.qty} шт. (${fmtNum(newPrice)} ₸/шт)</div>
            <div>
              <label class="field-label" for="rpQty">Принять сейчас (шт.)</label>
              <input id="rpQty" type="number" inputmode="numeric" min="1" max="${t.qty}" value="${t.qty}" class="input font-bold" style="font-size:16px;" />
            </div>
            ${needsPriceChoice ? `
              <div class="price-mode-box">
                <div class="price-mode-summary tabular">
                  <span>На складе: <strong>${fmtNum(oldQty)} шт. × ${fmtNum(oldPrice)} ₸</strong></span>
                  <span id="rpIncomingLine">Приходит: <strong>+${fmtNum(t.qty)} шт. × ${fmtNum(newPrice)} ₸</strong></span>
                </div>
                <div class="seg-group" style="width:100%;">
                  <button type="button" id="rpPriceAvgBtn" class="seg-btn flex-1 active" style="justify-content:center;">Средняя</button>
                  <button type="button" id="rpPriceNewBtn" class="seg-btn flex-1" style="justify-content:center;">Новая: ${fmtNum(newPrice)} ₸</button>
                </div>
                <div id="rpPriceSummary" class="price-mode-summary tabular"></div>
              </div>
            ` : (existingPart ? `<div id="rpSimpleSummary" class="text-11 text-muted tabular"></div>` : '')}
          </form>
        `,
        footHtml: `
          <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
          <button type="submit" form="receivePartForm" class="btn btn-emerald flex-1">Принять на склад</button>
        `
      });

      const rpQtyEl = document.getElementById('rpQty');
      const updateRpPreview = () => {
        const rq = Math.max(1, Math.min(t.qty, Math.round(Number(rpQtyEl.value) || t.qty)));
        const totalQ = oldQty + rq;
        if (needsPriceChoice) {
          const avgP = calcWeightedUnitPrice(oldQty, oldPrice, rq, newPrice);
          const chosenP = priceMode === 'avg' ? avgP : newPrice;
          const incEl = document.getElementById('rpIncomingLine');
          const avgBtn = document.getElementById('rpPriceAvgBtn');
          const newBtn = document.getElementById('rpPriceNewBtn');
          const sumEl = document.getElementById('rpPriceSummary');
          if (incEl) incEl.innerHTML = `Приходит: <strong>+${fmtNum(rq)} шт. × ${fmtNum(newPrice)} ₸</strong>`;
          if (avgBtn) {
            avgBtn.textContent = `Средняя: ${fmtNum(avgP)} ₸`;
            avgBtn.classList.toggle('active', priceMode === 'avg');
          }
          if (newBtn) newBtn.classList.toggle('active', priceMode === 'new');
          if (sumEl) {
            sumEl.innerHTML = `<span>Итог на складе: <strong>${fmtNum(totalQ)} шт. × ${fmtNum(chosenP)} ₸</strong></span><strong>${fmtNum(totalQ * chosenP)} ₸</strong>`;
          }
        } else if (existingPart) {
          const simpEl = document.getElementById('rpSimpleSummary');
          const resP = newPrice > 0 ? newPrice : oldPrice;
          if (simpEl) simpEl.textContent = `Станет на складе: ${fmtNum(totalQ)} шт. × ${fmtNum(resP)} ₸ (${fmtNum(totalQ * resP)} ₸)`;
        }
      };

      if (needsPriceChoice) {
        document.getElementById('rpPriceAvgBtn').addEventListener('click', () => { priceMode = 'avg'; updateRpPreview(); });
        document.getElementById('rpPriceNewBtn').addEventListener('click', () => { priceMode = 'new'; updateRpPreview(); });
      }
      rpQtyEl.addEventListener('input', updateRpPreview);
      updateRpPreview();

      document.getElementById('receivePartForm').addEventListener('submit', e => {
        e.preventDefault();
        const recQty = Math.max(1, Math.min(t.qty, Math.round(Number(rpQtyEl.value) || t.qty)));
        pushUndoSnapshot();
        if (!Array.isArray(state.parts)) state.parts = [];
        let target = t.partId ? state.parts.find(p => p.id === t.partId) : null;
        if (!target) {
          target = state.parts.find(p => normPart(p.name) === normPart(t.name));
        }
        let appliedPrice = newPrice;
        if (target) {
          const curQ = Math.max(0, Number(target.qty) || 0);
          const curP = Math.max(0, Number(target.price) || 0);
          if (newPrice > 0) {
            appliedPrice = (priceMode === 'avg' && curQ > 0 && curP > 0)
              ? calcWeightedUnitPrice(curQ, curP, recQty, newPrice)
              : newPrice;
            target.price = appliedPrice;
          } else {
            appliedPrice = curP;
          }
          target.qty = curQ + recQty;
          clearDismissedDeficit('part:' + target.id);
        } else {
          state.parts.unshift({
            id: nextPartId(),
            name: t.name,
            compat: t.compat || 'Все Bambu',
            qty: recQty,
            min: Math.max(1, Math.floor(recQty / 2)),
            price: newPrice,
            platform: t.platform || 'Pinduoduo',
            note: `Принято ${todayIso()}`
          });
        }
        if (recQty >= t.qty) {
          state.transit = state.transit.filter(x => x.id !== t.id);
        } else {
          t.qty -= recQty;
        }
        recordDailyPartRestock(recQty * newPrice);
        logAction('receive', `Принята запчасть ${t.name}: +${recQty} шт. (${fmtNum(appliedPrice)} ₸/шт)`);
        saveState();
        closeModal();
        fleetMode = 'parts';
        activeTab = 'fleet';
        renderActiveView();
        showToast(`Принято +${recQty} шт. · Цена ${fmtNum(appliedPrice)} ₸/шт`, true);
      });
      return;
    }

    if (t.kind === 'hardware') {
      const existingHw = (t.hwId ? state.hardware.find(h => h.id === t.hwId) : null)
        || state.hardware.find(h => normPart(h.name) === normPart(t.name))
        || null;
      const oldQty = existingHw ? Math.max(0, Number(existingHw.qty) || 0) : 0;
      const oldPrice = existingHw ? Math.max(0, Number(existingHw.price) || 0) : 0;
      const newPrice = Math.max(0, Number(t.price) || 0);
      const needsPriceChoice = Boolean(existingHw && oldQty > 0 && oldPrice > 0 && newPrice > 0 && oldPrice !== newPrice);
      let priceMode = 'avg';

      openModal({
        title: 'Приёмка фурнитуры на склад',
        bodyHtml: `
          <form id="receiveHwForm" style="display:flex; flex-direction:column; gap:10px;">
            <div class="text-xs">🔩 <strong>${esc(t.name)}</strong> · в заказе ${t.qty} шт. (${fmtNum(newPrice)} ₸/шт)</div>
            <div>
              <label class="field-label" for="rhQty">Принять сейчас (шт.)</label>
              <input id="rhQty" type="number" inputmode="numeric" min="1" max="${t.qty}" value="${t.qty}" class="input font-bold" style="font-size:16px;" />
            </div>
            ${needsPriceChoice ? `
              <div class="price-mode-box">
                <div class="price-mode-summary tabular">
                  <span>На складе: <strong>${fmtNum(oldQty)} шт. × ${fmtNum(oldPrice)} ₸</strong></span>
                  <span id="rhIncomingLine">Приходит: <strong>+${fmtNum(t.qty)} шт. × ${fmtNum(newPrice)} ₸</strong></span>
                </div>
                <div class="seg-group" style="width:100%;">
                  <button type="button" id="rhPriceAvgBtn" class="seg-btn flex-1 active" style="justify-content:center;">Средняя</button>
                  <button type="button" id="rhPriceNewBtn" class="seg-btn flex-1" style="justify-content:center;">Новая: ${fmtNum(newPrice)} ₸</button>
                </div>
                <div id="rhPriceSummary" class="price-mode-summary tabular"></div>
              </div>
            ` : (existingHw ? `<div id="rhSimpleSummary" class="text-11 text-muted tabular"></div>` : '')}
          </form>
        `,
        footHtml: `
          <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
          <button type="submit" form="receiveHwForm" class="btn btn-emerald flex-1">Принять на склад</button>
        `
      });

      const rhQtyEl = document.getElementById('rhQty');
      const updateRhPreview = () => {
        const rq = Math.max(1, Math.min(t.qty, Math.round(Number(rhQtyEl.value) || t.qty)));
        const totalQ = oldQty + rq;
        if (needsPriceChoice) {
          const avgP = calcWeightedUnitPrice(oldQty, oldPrice, rq, newPrice);
          const chosenP = priceMode === 'avg' ? avgP : newPrice;
          const incEl = document.getElementById('rhIncomingLine');
          const avgBtn = document.getElementById('rhPriceAvgBtn');
          const newBtn = document.getElementById('rhPriceNewBtn');
          const sumEl = document.getElementById('rhPriceSummary');
          if (incEl) incEl.innerHTML = `Приходит: <strong>+${fmtNum(rq)} шт. × ${fmtNum(newPrice)} ₸</strong>`;
          if (avgBtn) {
            avgBtn.textContent = `Средняя: ${fmtNum(avgP)} ₸`;
            avgBtn.classList.toggle('active', priceMode === 'avg');
          }
          if (newBtn) newBtn.classList.toggle('active', priceMode === 'new');
          if (sumEl) {
            sumEl.innerHTML = `<span>Итог на складе: <strong>${fmtNum(totalQ)} шт. × ${fmtNum(chosenP)} ₸</strong></span><strong>${fmtNum(totalQ * chosenP)} ₸</strong>`;
          }
        } else if (existingHw) {
          const simpEl = document.getElementById('rhSimpleSummary');
          const resP = newPrice > 0 ? newPrice : oldPrice;
          if (simpEl) simpEl.textContent = `Станет на складе: ${fmtNum(totalQ)} шт. × ${fmtNum(resP)} ₸ (${fmtNum(totalQ * resP)} ₸)`;
        }
      };

      if (needsPriceChoice) {
        document.getElementById('rhPriceAvgBtn').addEventListener('click', () => { priceMode = 'avg'; updateRhPreview(); });
        document.getElementById('rhPriceNewBtn').addEventListener('click', () => { priceMode = 'new'; updateRhPreview(); });
      }
      rhQtyEl.addEventListener('input', updateRhPreview);
      updateRhPreview();

      document.getElementById('receiveHwForm').addEventListener('submit', e => {
        e.preventDefault();
        const recQty = Math.max(1, Math.min(t.qty, Math.round(Number(rhQtyEl.value) || t.qty)));
        pushUndoSnapshot();
        let target = t.hwId ? state.hardware.find(h => h.id === t.hwId) : null;
        if (!target) {
          target = state.hardware.find(h => normPart(h.name) === normPart(t.name));
        }
        let appliedPrice = newPrice;
        if (target) {
          const curQ = Math.max(0, Number(target.qty) || 0);
          const curP = Math.max(0, Number(target.price) || 0);
          if (newPrice > 0) {
            appliedPrice = (priceMode === 'avg' && curQ > 0 && curP > 0)
              ? calcWeightedUnitPrice(curQ, curP, recQty, newPrice)
              : newPrice;
            target.price = appliedPrice;
          } else {
            appliedPrice = curP;
          }
          target.qty = curQ + recQty;
          clearDismissedDeficit('hw:' + target.id);
        } else {
          state.hardware.unshift({
            id: nextHwId(),
            name: t.name,
            qty: recQty,
            min: Math.max(2, Math.round(recQty / 2)),
            price: newPrice,
            platform: t.platform || 'Pinduoduo',
            note: `Принято ${todayIso()}`
          });
        }
        if (recQty >= t.qty) {
          state.transit = state.transit.filter(x => x.id !== t.id);
        } else {
          t.qty -= recQty;
        }
        recordDailyHardwareRestock(recQty * newPrice);
        logAction('receive', `Принята фурнитура ${t.name}: +${recQty} шт. (${fmtNum(appliedPrice)} ₸/шт)`);
        saveState();
        closeModal();
        stockMode = 'hardware';
        activeTab = 'stock';
        renderActiveView();
        showToast(`Принято +${recQty} шт. · Цена ${fmtNum(appliedPrice)} ₸/шт`, true);
      });
      return;
    }

    const isRefill = `${t.brand} ${t.note}`.toLowerCase().includes('refill');
    const defTare = isRefill ? 0 : 210;
    const tareOptions = TARE_PRESETS.map(p => `<option value="${p.grams}" ${p.grams === defTare ? 'selected' : ''}>${esc(p.label)}</option>`).join('');

    openModal({
      title: 'Приёмка заказа на склад',
      bodyHtml: `
        <form id="receiveForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="text-xs"><strong>${esc(t.color)}</strong> (${esc(t.mat)} ${esc(t.finish)}, ${esc(t.brand)}) · в заказе ${t.qty} шт.</div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="rfQty">Принять сейчас (шт.)</label>
              <input id="rfQty" type="number" inputmode="numeric" min="1" max="${t.qty}" value="${t.qty}" class="input font-bold" />
            </div>
            <div>
              <label class="field-label" for="rfNet">Факт. нетто/шт (г)</label>
              <input id="rfNet" type="number" inputmode="numeric" min="100" value="${t.gramsPerRoll}" class="input font-bold" />
            </div>
          </div>
          <div class="form-grid-2">
            <div>
              <label class="field-label" for="rfTarePreset">Пресет катушки</label>
              <select id="rfTarePreset" class="select">${tareOptions}</select>
            </div>
            <div>
              <label class="field-label" for="rfTare">Вес тары (г)</label>
              <input id="rfTare" type="number" inputmode="numeric" min="0" value="${defTare}" class="input font-bold" />
            </div>
          </div>
        </form>
      `,
      footHtml: `
        <button type="button" data-close-modal class="btn btn-outline">Отмена</button>
        <button type="submit" form="receiveForm" class="btn btn-emerald flex-1">Принять на склад</button>
      `
    });

    const presetEl = document.getElementById('rfTarePreset');
    const tareEl = document.getElementById('rfTare');
    presetEl.addEventListener('change', () => { tareEl.value = presetEl.value; });

    document.getElementById('receiveForm').addEventListener('submit', e => {
      e.preventDefault();
      const recQty = Math.max(1, Math.min(t.qty, Number(document.getElementById('rfQty').value) || t.qty));
      const net = Math.max(100, Number(document.getElementById('rfNet').value) || 1000);
      const tare = Math.max(0, Number(tareEl.value) || 0);
      pushUndoSnapshot();
      for (let i = 0; i < recQty; i++) {
        state.spools.unshift({
          id: nextSpoolId(),
          mat: t.mat,
          finish: t.finish,
          color: t.color,
          hex: safeHex(t.hex),
          brand: t.brand,
          initial: net,
          net,
          reserved: 0,
          tare,
          min: 300,
          price: t.price,
          lastDried: '',
          lastUsed: todayIso(),
          createdAt: todayIso(),
          firstUsed: '',
          totalConsumed: 0,
          printCount: 0,
          flow: '',
          kFactor: '',
          note: `Принято ${todayIso()}`
        });
      }
      if (recQty >= t.qty) {
        state.transit = state.transit.filter(x => x.id !== t.id);
      } else {
        t.qty -= recQty;
      }
      recordDailyFilamentRestock(t.mat, recQty * net, recQty * (Number(t.price) || 0));
      clearDismissedDeficit(normKey(t.mat, t.finish, t.color));
      logAction('receive', `Принято ${recQty} шт. ${t.mat} ${t.color} (${net} г)`);
      saveState();
      closeModal();
      activeTab = 'overview';
      renderActiveView();
      showToast(`Принято на склад: ${recQty} шт.`, true);
    });
  }

  function openHistoryModal(selectedMonth = null) {
    const curMonth = currentMonthIso();
    const monthsSet = new Set([curMonth]);
    state.history.forEach(h => {
      if (h.month && /^\d{4}-\d{2}$/.test(h.month)) monthsSet.add(h.month);
    });
    const months = Array.from(monthsSet).sort().reverse();
    const activeMonth = (selectedMonth && (selectedMonth === 'ALL' || months.includes(selectedMonth))) ? selectedMonth : curMonth;

    let monthGrams = 0;
    let monthPlasticCost = 0;
    let monthHwQty = 0;
    let monthHwCost = 0;
    let monthPartQty = 0;
    let monthPartCost = 0;
    const byMat = new Map();
    state.history.forEach(h => {
      const matchMonth = activeMonth === 'ALL' ? true : (h.month === activeMonth);
      const isUsageType = h.type === 'deduct' || h.type === 'calc' || h.type === 'weigh' ||
        ((h.type === 'edit' || h.type === 'maint') && (h.grams > 0 || h.hwQty > 0));
      if (!matchMonth || !isUsageType) return;
      if (h.mat === 'Запчасти') {
        monthPartQty += h.hwQty || 0;
        monthPartCost += h.cost || 0;
      } else if (h.mat === 'Фурнитура' || h.hwQty > 0) {
        monthHwQty += h.hwQty || 0;
        monthHwCost += h.cost || 0;
      } else if (h.grams > 0) {
        monthGrams += h.grams;
        monthPlasticCost += h.cost || 0;
        const m = h.mat || 'Смешанный';
        byMat.set(m, (byMat.get(m) || 0) + h.grams);
      }
    });
    const monthTotalCost = monthPlasticCost + monthHwCost + monthPartCost;

    const matBadges = Array.from(byMat.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([m, g]) => `<span class="badge ${matBadgeClass(m)}">${esc(m)}: ${fmtNum(g)} г</span>`)
      .join('');
    const hwBadge = (monthHwQty > 0
      ? `<span class="badge badge-hw">🔩 Фурнитура: ${fmtNum(monthHwQty)} шт. (${fmtNum(monthHwCost)} ₸)</span>`
      : '') + (monthPartQty > 0
      ? `<span class="badge badge-part">🔧 Запчасти: ${fmtNum(monthPartQty)} шт. (${fmtNum(monthPartCost)} ₸)</span>`
      : '');

    const monthOpts = months.map(m => `<option value="${esc(m)}" ${m === activeMonth ? 'selected' : ''}>${esc(m)}</option>`).join('') +
      `<option value="ALL" ${activeMonth === 'ALL' ? 'selected' : ''}>За всё время</option>`;

    const statsHtml = `
      <div class="stats-box">
        <div class="stats-head-row">
          <span class="section-heading">Аналитика расхода</span>
          <select id="histMonthSelect" class="month-select" aria-label="Выбор месяца">${monthOpts}</select>
        </div>
        <div class="stats-grid">
          <div>
            <div class="text-11 text-muted">Пластик</div>
            <div class="font-bold tabular" style="font-size:15px;">${fmtNum(monthGrams)} г <span class="text-11 text-muted" style="font-weight:400;">· ${fmtNum(monthPlasticCost)} ₸</span></div>
          </div>
          <div>
            <div class="text-11 text-muted">Итого расход (всего)</div>
            <div class="font-bold tabular" style="font-size:15px; color:var(--brand);">${fmtNum(monthTotalCost)} ₸</div>
          </div>
        </div>
        ${(matBadges || hwBadge) ? `<div class="stats-mat-row">${matBadges}${hwBadge}</div>` : `<div class="text-11 text-muted">Нет списаний за выбранный период</div>`}
      </div>
    `;

    const visibleHist = activeMonth === 'ALL'
      ? state.history
      : state.history.filter(h => h.month === activeMonth);

    const rows = visibleHist.length
      ? visibleHist.slice(0, 60).map(h => `
          <div class="hist-row">
            <span class="truncate">${esc(h.text)}</span>
            <span class="text-11 text-muted shrink-0 tabular">${esc(h.at)}</span>
          </div>
        `).join('')
      : `<div class="empty-state">Записей за выбранный период нет</div>`;

    openModal({
      title: `Журнал и аналитика (${state.history.length})`,
      bodyHtml: `${statsHtml}<div style="display:flex; flex-direction:column; gap:6px;">${rows}</div>`,
      footHtml: `
        ${state.history.length ? `<button id="clearHistBtn" type="button" class="btn btn-rose-soft">Очистить</button>` : ''}
        <button type="button" data-close-modal class="btn btn-brand flex-1">Закрыть</button>
      `
    });

    document.getElementById('histMonthSelect').addEventListener('change', e => {
      openHistoryModal(e.target.value);
    });

    const clr = document.getElementById('clearHistBtn');
    if (clr) {
      clr.addEventListener('click', () => {
        openConfirmModal('Очистить журнал?', 'Вся история операций и статистика расхода будут удалены.', 'Очистить', () => {
          pushUndoSnapshot();
          state.history = [];
          saveState();
          renderActiveView();
          showToast('Журнал очищен', true);
        });
      });
    }
  }

  function openBackupModal() {
    openModal({
      title: 'Google Таблицы и Бэкап',
      bodyHtml: `
        <div class="cloud-box">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold">Google Таблицы (Телефон ↔ ПК)</span>
            <span class="text-11 text-muted">${cloudCfg.lastSyncText ? 'Синхр. ' + esc(cloudCfg.lastSyncText) : 'Готово'}</span>
          </div>
          <div class="text-11 text-muted">
            Профиль: <strong>${esc(currentUser || "Altinbek")}</strong>. База и читаемые листы (Склад, Фурнитура, Запчасти, Принтеры и ТО, Ремонты, В пути, Докупить, Журнал, Архив, Расход) хранятся в вашей Google Таблице.
          </div>
          <label class="check-row">
            <input id="cloudAutoChk" type="checkbox" ${cloudCfg.autoSync ? 'checked' : ''} />
            <span>Автосинхронизация после каждого изменения</span>
          </label>
          <div class="form-grid-2">
            <button id="btnCloudPush" type="button" class="btn btn-sm btn-emerald">⬆ В Таблицу</button>
            <button id="btnCloudPull" type="button" class="btn btn-sm btn-sky">⬇ Из Таблицы</button>
          </div>
          <div class="divider" style="margin-top:4px; padding-top:8px;">
            <label class="field-label" for="cloudScriptUrlInput">URL скрипта Google (Apps Script)</label>
            <div class="flex gap-15">
              <input id="cloudScriptUrlInput" type="url" class="input flex-1" style="font-size:11.5px; min-height:34px;" value="${esc(getScriptUrl())}" placeholder="https://script.google.com/macros/s/.../exec" />
              <button id="btnSaveScriptUrl" type="button" class="btn btn-sm btn-outline">Сохранить</button>
            </div>
          </div>
        </div>

        <div class="section-heading">Локальный бэкап (JSON / CSV)</div>

        <div class="form-grid-2">
          <button id="btnExportJson" type="button" class="btn btn-brand">⬇ Скачать JSON</button>
          <button id="btnExportCsv" type="button" class="btn btn-outline">⬇ Склад в CSV</button>
        </div>

        <label class="btn btn-soft btn-full" style="cursor:pointer;">
          ⬆ Загрузить JSON-бэкап с устройства
          <input id="importJsonInput" type="file" accept=".json" class="hidden" />
        </label>

        <div class="divider">
          <div class="field-label">Быстрый перенос текстом (Telegram / Заметки):</div>
          <div class="flex gap-2 mb-2">
            <button id="btnCopyJsonText" type="button" class="btn btn-sm btn-outline flex-1">Скопировать базу</button>
            <button id="btnApplyJsonText" type="button" class="btn btn-sm btn-emerald flex-1">Вставить из поля ниже</button>
          </div>
          <textarea id="pasteJsonArea" class="textarea" placeholder="Вставьте сюда ранее скопированный JSON..."></textarea>
        </div>

        <div class="divider">
          <button id="btnResetDemo" type="button" class="btn btn-rose-soft btn-full">Сбросить к стартовым данным</button>
        </div>
      `,
      footHtml: `<button type="button" data-close-modal class="btn btn-outline btn-full">Готово</button>`
    });

    const autoChk = document.getElementById('cloudAutoChk');
    autoChk.addEventListener('change', () => {
      cloudCfg.autoSync = autoChk.checked;
      saveCloudCfg();
      updateOnlineStatus();
    });
    const pushBtn = document.getElementById('btnCloudPush');
    const pullBtn = document.getElementById('btnCloudPull');
    document.getElementById('btnSaveScriptUrl').addEventListener('click', () => {
      const val = document.getElementById('cloudScriptUrlInput').value.trim();
      if (!isValidScriptUrl(val)) {
        showToast('Укажите корректный URL вида https://script.google.com/macros/s/.../exec');
        return;
      }
      cloudCfg.scriptUrl = val;
      cloudCfg.appliedDefaultUrl = String(DEFAULT_SCRIPT_URL || '').trim();
      saveCloudCfg();
      showToast('URL Google Apps Script сохранён');
    });
    pushBtn.addEventListener('click', async () => {
      pushBtn.disabled = true; pullBtn.disabled = true;
      pushBtn.textContent = 'Синхронизация...';
      await pushToCloud({ silent: false, force: false });
      pushBtn.disabled = false; pullBtn.disabled = false;
      pushBtn.textContent = '⬆ В Таблицу';
    });
    pullBtn.addEventListener('click', async () => {
      pushBtn.disabled = true; pullBtn.disabled = true;
      pullBtn.textContent = 'Загрузка...';
      const ok = await pullFromCloud(false);
      pushBtn.disabled = false; pullBtn.disabled = false;
      pullBtn.textContent = '⬇ Из Таблицы';
      if (ok) closeModal();
    });

    document.getElementById('btnExportJson').addEventListener('click', () => {
      downloadFile(`filamentos-backup-${todayIso()}.json`, JSON.stringify(state, null, 2), 'application/json');
    });

    document.getElementById('btnExportCsv').addEventListener('click', () => {
      const escCsv = v => `"${String(v).replace(/"/g, '""')}"`;
      const header = 'ID,Материал,Фактура,Цвет,Бренд,Нетто_г,Резерв_г,Номинал_г,Тара_г,Порог_г,Списано_г,Печатей,Цена_KZT,Сушка,Flow,K,Примечание';
      const rows = state.spools.map(s => [
        s.id, s.mat, s.finish, s.color, s.brand, s.net, s.reserved || 0, s.initial, s.tare, s.min,
        Number(s.totalConsumed) || 0, Number(s.printCount) || 0, s.price,
        s.lastDried || '', s.flow || '', s.kFactor || '', s.note || ''
      ].map(escCsv).join(','));
      const hwSection = state.hardware.length ? [
        '',
        'ID,Название_фурнитуры,Площадка,Остаток_шт,Порог_шт,Цена_шт_KZT,Примечание',
        ...state.hardware.map(h => [
          h.id, h.name, h.platform || '', h.qty, h.min, h.price, h.note || ''
        ].map(escCsv).join(','))
      ] : [];
      downloadFile(`filamentos-stock-${todayIso()}.csv`, '\uFEFF' + [header, ...rows, ...hwSection].join('\n'), 'text/csv;charset=utf-8');
    });

    document.getElementById('btnCopyJsonText').addEventListener('click', () => {
      copyText(JSON.stringify(state), 'База скопирована в буфер');
    });

    function importFromRawJson(rawText) {
      try {
        const parsed = JSON.parse(rawText);
        if (!Array.isArray(parsed.spools)) throw new Error('bad');
        pushUndoSnapshot();
        state = sanitizeState(parsed);
        analyticsCacheSig = '';
        saveState();
        closeModal();
        renderActiveView();
        showToast(`Импортировано катушек: ${state.spools.length}`, true);
      } catch (err) {
        showToast('Ошибка: некорректный формат JSON');
      }
    }

    document.getElementById('btnApplyJsonText').addEventListener('click', () => {
      const val = document.getElementById('pasteJsonArea').value.trim();
      if (!val) { showToast('Вставьте JSON в текстовое поле'); return; }
      importFromRawJson(val);
    });

    document.getElementById('importJsonInput').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => importFromRawJson(reader.result);
      reader.readAsText(file);
    });

    document.getElementById('btnResetDemo').addEventListener('click', () => {
      openConfirmModal('Сбросить всю базу?', 'Все текущие остатки, заказы, пресеты и журнал будут заменены на стартовый набор.', 'Сбросить', () => {
        pushUndoSnapshot();
        state = clone(DEFAULT_STATE);
        analyticsCacheSig = '';
        saveState();
        renderActiveView();
        showToast('Стартовые данные восстановлены', true);
      });
    });
  }

  // --- Helper: aggregate calculator filament needs by spoolId ---
  function getCalcPlanBySpool() {
    const qty = Math.max(1, Number(state.calc.qty) || 1);
    const totals = new Map();
    state.calc.filaments.forEach(row => {
      const need = (Math.max(0, Number(row.grams) || 0)) * qty;
      if (row.spoolId && need > 0) {
        totals.set(row.spoolId, (totals.get(row.spoolId) || 0) + need);
      }
    });
    const plan = [];
    totals.forEach((need, spoolId) => {
      const sp = state.spools.find(s => s.id === spoolId);
      if (sp) plan.push({ sp, need });
    });
    return { qty, plan };
  }

  // --- Global Event Wiring ---
  window.addEventListener('online', () => {
    updateOnlineStatus();
    if (cloudCfg.autoSync) pullFromCloud(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (!currentUser || !cloudCfg.autoSync) return;
    if (document.visibilityState === 'hidden') {
      if (syncDebounceTimer && navigator.onLine !== false) {
        clearTimeout(syncDebounceTimer);
        syncDebounceTimer = null;
        pushToCloud({ silent: true, force: false });
      }
      return;
    }
    if (document.visibilityState !== 'visible' || isSyncing || isPulling) return;
    if (isDirty || syncDebounceTimer) {
      scheduleCloudPush();
      return;
    }
    pullFromCloud(true);
  });
  window.addEventListener('pagehide', flushPendingPushKeepalive);
  window.addEventListener('offline', updateOnlineStatus);

  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      renderActiveView();
    });
  });

  document.getElementById('authEditScriptBtn').addEventListener('click', () => {
    syncAuthUrlUi(true);
    const inp = document.getElementById('authScriptUrl');
    if (inp) { inp.focus(); inp.select(); }
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    if (syncDebounceTimer) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = null;
    }
    if (isDirty && cloudCfg.autoSync && navigator.onLine !== false) {
      await pushToCloud({ silent: true, force: false });
    }
    cloudCfg.sessionToken = '';
    cloudCfg.user = '';
    saveCloudCfg();
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = clone(DEFAULT_STATE);
    analyticsCacheSig = '';
    undoSnapshot = null;
    isDirty = false;
    setLastSyncedTs(0);
    showAuthGate('');
    showToast('Вы вышли из профиля');
  });

  document.getElementById('authForm').addEventListener('submit', async e => {
    e.preventDefault();
    const scriptInput = document.getElementById('authScriptUrl');
    const enteredUrl = scriptInput ? scriptInput.value.trim() : getScriptUrl();
    const login = document.getElementById('authLogin').value.trim();
    const password = document.getElementById('authPassword').value;
    const errEl = document.getElementById('authError');
    const btn = document.getElementById('authSubmitBtn');
    errEl.classList.add('hidden');

    if (!isValidScriptUrl(enteredUrl)) {
      syncAuthUrlUi(true);
      errEl.textContent = 'Вставьте корректный URL веб-приложения Google Apps Script (заканчивается на /exec)';
      errEl.classList.remove('hidden');
      return;
    }

    cloudCfg.scriptUrl = enteredUrl;
    cloudCfg.appliedDefaultUrl = String(DEFAULT_SCRIPT_URL || '').trim();
    saveCloudCfg();

    btn.disabled = true;
    btn.textContent = 'Вход...';
    try {
      const data = await callSheetsApi({ action: 'login', login, password });
      if (!data || !data.ok || !data.token) {
        errEl.textContent = (data && data.error) || 'Неверный логин или пароль';
        errEl.classList.remove('hidden');
        return;
      }
      cloudCfg.sessionToken = data.token;
      cloudCfg.user = data.user || login;
      saveCloudCfg();
      document.getElementById('authPassword').value = '';
      enterApp(cloudCfg.user);
    } catch (err) {
      errEl.textContent = 'Нет связи с Google Apps Script. Проверьте URL и доступ («Все» / «Anyone»).';
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Войти';
    }
  });

  document.getElementById('openFleetBtn').addEventListener('click', () => {
    activeTab = activeTab === 'fleet' ? 'overview' : 'fleet';
    renderActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('fleetTabPrinters').addEventListener('click', () => { fleetMode = 'printers'; renderFleet(); });
  document.getElementById('fleetTabParts').addEventListener('click', () => { fleetMode = 'parts'; renderFleet(); });
  document.getElementById('fleetTabLogs').addEventListener('click', () => { fleetMode = 'logs'; renderFleet(); });
  document.getElementById('addPrinterBtn').addEventListener('click', () => openPrinterFormModal(null));
  document.getElementById('addPartBtn').addEventListener('click', () => openPartFormModal(null));
  document.getElementById('addMaintLogBtn').addEventListener('click', openManualMaintLogModal);
  document.getElementById('fleetFilterAll').addEventListener('click', () => { fleetFilterDueOnly = false; renderFleet(); });
  document.getElementById('fleetFilterDue').addEventListener('click', () => { fleetFilterDueOnly = true; renderFleet(); });
  document.getElementById('partsFilterAll').addEventListener('click', () => { partsFilterLow = false; renderFleet(); });
  document.getElementById('partsFilterLow').addEventListener('click', () => { partsFilterLow = true; renderFleet(); });
  document.getElementById('partsSearch').addEventListener('input', e => { partsSearch = e.target.value; renderFleet(); });
  document.getElementById('partsSortSelect').addEventListener('change', e => {
    uiPrefs.partsSort = e.target.value;
    saveUiPrefs();
    renderFleet();
  });
  document.getElementById('fleetContent').addEventListener('click', e => {
    const qAdd = e.target.closest('button[data-quick-add-printer]');
    if (qAdd) {
      openPrinterFormModal(null, qAdd.dataset.quickAddPrinter);
      return;
    }
    const btn = e.target.closest('button[data-fleet-action]');
    if (!btn) return;
    const act = btn.dataset.fleetAction;
    const prId = btn.dataset.pr;
    const taskId = btn.dataset.task;
    const partId = btn.dataset.part;
    if (act === 'add-my-duo') {
      pushUndoSnapshot();
      if (!Array.isArray(state.printers)) state.printers = [];
      ['A1 mini', 'A2L Combo'].forEach(model => {
        state.printers.push({
          id: nextPrinterId(),
          name: `Bambu Lab ${model}`,
          model,
          nozzle: '0.4 мм',
          hours: 0,
          status: 'active',
          note: '',
          tasks: buildDefaultMaintTasks(model, true, 0)
        });
      });
      logAction('add', 'Добавлен парк: Bambu Lab A1 mini + Bambu Lab A2L Combo');
      saveState();
      renderActiveView();
      showToast('Добавлены A1 mini и A2L Combo с регламентом ТО', true);
    } else if (act === 'go-buy') {
      activeTab = 'buy';
      renderActiveView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (act === 'new-maint-log') openManualMaintLogModal();
    else if (act === 'del-maint-log') {
      const logId = btn.dataset.log;
      if (!logId) return;
      openConfirmModal('Удалить запись ТО?', 'Запись будет удалена из истории обслуживания.', 'Удалить', () => {
        pushUndoSnapshot();
        state.maintenanceLogs = (state.maintenanceLogs || []).filter(m => m.id !== logId);
        saveState();
        renderActiveView();
        showToast('Запись удалена', true);
      });
    } else if (act === 'edit-printer') openPrinterFormModal(prId);
    else if (act === 'add-task') openMaintTaskModal(prId, null);
    else if (act === 'edit-task') openMaintTaskModal(prId, taskId);
    else if (act === 'done-task') completeMaintTask(prId, taskId);
    else if (act === 'add-hours') openPrinterHoursModal(prId);
    else if (act === 'new-part') openPartFormModal(null);
    else if (act === 'part-restock') openPartRestockModal(partId);
    else if (act === 'part-edit') openPartFormModal(partId);
    else if (act === 'part-dec1') {
      const p = (state.parts || []).find(x => x.id === partId);
      if (!p) return;
      if (p.qty <= 0) { showToast('Остаток уже 0 шт.'); return; }
      pushUndoSnapshot();
      p.qty = Math.max(0, p.qty - 1);
      const pCost = Number(p.price) || 0;
      recordDailyPartUsage(1, pCost);
      logAction('deduct', `Запчасть ${p.name}: −1 шт. (ост. ${p.qty} шт.)`, { cost: pCost, mat: 'Запчасти', hwQty: 1 });
      saveState();
      renderActiveView();
      showToast(`${p.name}: −1 шт. (ост. ${p.qty})`, true);
    }
  });
  document.getElementById('openBackupBtn').addEventListener('click', openBackupModal);
  document.getElementById('openHistoryBtn').addEventListener('click', () => openHistoryModal(null));
  document.getElementById('addSpoolBtn').addEventListener('click', () => openSpoolFormModal(null));
  document.getElementById('addHwBtn').addEventListener('click', () => openHardwareFormModal(null));
  document.getElementById('stockTabFil').addEventListener('click', () => { stockMode = 'filament'; renderStock(); });
  document.getElementById('stockTabHw').addEventListener('click', () => { stockMode = 'hardware'; renderStock(); });
  document.getElementById('stockTabArch').addEventListener('click', () => { stockMode = 'archive'; renderStock(); });
  document.getElementById('stockTabStats').addEventListener('click', () => { stockMode = 'stats'; renderStock(); });
  document.getElementById('stockSortSelect').addEventListener('change', e => {
    const val = e.target.value;
    if (stockMode === 'filament') uiPrefs.stockSortFil = val;
    else if (stockMode === 'hardware') uiPrefs.stockSortHw = val;
    else if (stockMode === 'archive') uiPrefs.stockSortArch = val;
    saveUiPrefs();
    renderStock();
  });
  document.querySelectorAll('.tr-mat-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      transitFilterMat = btn.dataset.trMat;
      renderTransit();
    });
  });
  document.getElementById('transitSortSelect').addEventListener('change', e => {
    uiPrefs.transitSort = e.target.value;
    saveUiPrefs();
    renderTransit();
  });
  document.getElementById('transitModeGrid').addEventListener('click', () => {
    uiPrefs.transitMode = 'grid';
    saveUiPrefs();
    renderTransit();
  });
  document.getElementById('transitModeList').addEventListener('click', () => {
    uiPrefs.transitMode = 'list';
    saveUiPrefs();
    renderTransit();
  });
  document.getElementById('transitSearchBtn').addEventListener('click', () => {
    const wrap = document.getElementById('transitSearchWrap');
    const inp = document.getElementById('transitSearchInput');
    const willShow = wrap.classList.contains('hidden');
    wrap.classList.toggle('hidden', !willShow);
    if (willShow) {
      inp.focus();
    } else if (transitSearch) {
      transitSearch = '';
      inp.value = '';
      renderTransit();
    }
  });
  document.getElementById('transitSearchInput').addEventListener('input', e => {
    transitSearch = e.target.value;
    renderTransit();
  });
  document.getElementById('transitSearchClear').addEventListener('click', () => {
    transitSearch = '';
    const inp = document.getElementById('transitSearchInput');
    inp.value = '';
    document.getElementById('transitSearchWrap').classList.add('hidden');
    renderTransit();
  });
  document.getElementById('transitWaveBar').addEventListener('click', e => {
    const btn = e.target.closest('button[data-tr-wave]');
    if (!btn) return;
    const w = btn.dataset.trWave || 'ALL';
    transitFilterWave = (transitFilterWave === w && w !== 'ALL') ? 'ALL' : w;
    renderTransit();
  });
  document.getElementById('dismissAllDeficitsBtn').addEventListener('click', () => {
    const keys = [
      ...getDeficitGroups().map(g => g.key),
      ...getHwDeficits().map(h => 'hw:' + h.id),
      ...getPartDeficits().map(p => 'part:' + p.id)
    ];
    if (!keys.length) return;
    pushUndoSnapshot();
    state.dismissedDeficits = Array.from(new Set([...(state.dismissedDeficits || []), ...keys]));
    saveState();
    renderActiveView();
    showToast('Уведомления о дефиците скрыты', true);
  });
  document.getElementById('restoreDeficitsBtn').addEventListener('click', () => {
    state.dismissedDeficits = [];
    saveState();
    renderActiveView();
    showToast('Скрытые уведомления восстановлены');
  });
  document.querySelectorAll('.arch-mat-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      archFilterMat = btn.dataset.archMat;
      renderStock();
    });
  });
  document.getElementById('hwFilterAll').addEventListener('click', () => { hwFilterLow = false; renderStock(); });
  document.getElementById('hwFilterLow').addEventListener('click', () => { hwFilterLow = true; renderStock(); });
  document.getElementById('ovAddSpoolBtn').addEventListener('click', () => openSpoolFormModal(null));
  document.getElementById('addBuyBtn').addEventListener('click', () => openAddBuyModal());
  document.getElementById('addTransitBtn').addEventListener('click', () => openOrderToTransitModal(null, null));

  document.getElementById('copyBuyListBtn').addEventListener('click', () => {
    const lines = [];
    if (buyFilterPlatform === 'ALL') {
      const dismissed = new Set(state.dismissedDeficits || []);
      getDeficitGroups().filter(g => !dismissed.has(g.key)).forEach(g => {
        lines.push(`[ДЕФИЦИТ] ${g.rep.mat} ${g.rep.finish} ${g.rep.color} (своб. ${g.totalAvail}г)`);
      });
      getHwDeficits().filter(h => !dismissed.has('hw:' + h.id)).forEach(h => {
        lines.push(`[ДЕФИЦИТ ФУРНИТУРА] ${h.name} (ост. ${h.qty} шт., порог ${h.min} шт.)`);
      });
      getPartDeficits().filter(p => !dismissed.has('part:' + p.id)).forEach(p => {
        lines.push(`[ДЕФИЦИТ ЗАПЧАСТЬ] ${p.name} (ост. ${p.qty} шт., порог ${p.min} шт.)`);
      });
    }
    const items = buyFilterPlatform === 'ALL'
      ? state.toBuy
      : state.toBuy.filter(b => (b.platform || 'Pinduoduo') === buyFilterPlatform);
    const byPlat = new Map();
    items.forEach(b => {
      const p = b.platform || 'Pinduoduo';
      if (!byPlat.has(p)) byPlat.set(p, []);
      byPlat.get(p).push(b);
    });
    byPlat.forEach((arr, plat) => {
      lines.push(`\n— ${plat} —`);
      arr.forEach(b => {
        if (b.kind === 'part') {
          lines.push(`🔧 ${b.name}${b.compat ? ' (' + b.compat + ')' : ''} — ${b.qty} шт.${b.cnQuery ? ' | CN: ' + b.cnQuery : ''}`);
        } else if (b.kind === 'hardware') {
          lines.push(`🔩 ${b.name} — ${b.qty} шт.${b.cnQuery ? ' | CN: ' + b.cnQuery : ''}`);
        } else {
          lines.push(`${b.mat} ${b.finish} ${b.color} — ${b.qty} шт. (${b.brand})${b.cnQuery ? ' | CN: ' + b.cnQuery : ''}`);
        }
      });
    });
    if (!lines.length) { showToast('Список закупок пуст'); return; }
    copyText(lines.join('\n').trim(), 'Список закупок скопирован');
  });

  // Modal close delegation + Backdrop protection for forms + Drag-select guard + Double-Esc
  const modalOverlayEl = document.getElementById('modalOverlay');
  const modalContentEl = document.getElementById('modalContent');
  const markModalDirty = e => {
    if (e.target && e.target.closest('form')) {
      modalFormDirty = true;
      modalEscWarnTs = 0;
    }
  };
  modalContentEl.addEventListener('input', markModalDirty);
  modalContentEl.addEventListener('change', markModalDirty);

  modalOverlayEl.addEventListener('pointerdown', e => {
    modalPointerDownOnBackdrop = (e.target.id === 'modalOverlay');
  });
  modalOverlayEl.addEventListener('click', e => {
    const clickedBackdrop = (e.target.id === 'modalOverlay' && modalPointerDownOnBackdrop);
    modalPointerDownOnBackdrop = false;
    if (e.target.closest('[data-close-modal]')) {
      closeModal();
      return;
    }
    if (clickedBackdrop) {
      if (modalLockBackdrop) {
        nudgeModal();
      } else {
        closeModal();
      }
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (modalOverlayEl.classList.contains('hidden')) return;
    if (modalLockBackdrop && modalFormDirty) {
      const now = Date.now();
      if (now - modalEscWarnTs > 2500) {
        modalEscWarnTs = now;
        nudgeModal();
        showToast('Форма не сохранена — нажмите Esc ещё раз для закрытия');
        return;
      }
    }
    closeModal();
  });

  // Undo button in Toast
  document.getElementById('toastUndoBtn').addEventListener('click', () => {
    if (!undoSnapshot) return;
    state = undoSnapshot;
    undoSnapshot = null;
    analyticsCacheSig = '';
    saveState();
    renderActiveView();
    showToast('Действие отменено', false);
  });

  // Overview events
  document.getElementById('overviewTransitStrip').addEventListener('click', e => {
    const togBtn = e.target.closest('button[data-ov-transit-toggle]');
    if (togBtn) { ovTransitExpanded = !ovTransitExpanded; renderOverview(); return; }
    const recBtn = e.target.closest('button[data-ov-receive]');
    if (recBtn) { openReceiveModal(recBtn.dataset.ovReceive); return; }
    const jump = e.target.closest('button[data-jump-tab]');
    if (jump) { activeTab = jump.dataset.jumpTab; renderActiveView(); }
  });

  document.querySelectorAll('.ov-mat-chip').forEach(c => {
    c.addEventListener('click', () => {
      ovFilterMat = c.dataset.ovMat;
      renderOverview();
    });
  });

  document.getElementById('ovFilterLow').addEventListener('click', () => {
    ovFilterLow = !ovFilterLow;
    renderOverview();
  });

  document.getElementById('ovSearchBtn').addEventListener('click', () => {
    activeTab = 'stock';
    renderActiveView();
    const inp = document.getElementById('stockSearch');
    if (inp) { inp.focus(); inp.select(); }
  });

  document.getElementById('ovModeGrid').addEventListener('click', () => {
    uiPrefs.overviewMode = 'grid';
    saveUiPrefs();
    renderOverview();
  });

  document.getElementById('ovModeTable').addEventListener('click', () => {
    uiPrefs.overviewMode = 'table';
    saveUiPrefs();
    renderOverview();
  });

  document.getElementById('ovSortSelect').addEventListener('change', e => {
    uiPrefs.overviewSort = VALID_OV_SORTS.has(e.target.value) ? e.target.value : 'default';
    saveUiPrefs();
    renderOverview();
  });

  document.getElementById('overviewContainer').addEventListener('click', e => {
    const actionBtn = e.target.closest('button[data-ov-action]');
    if (actionBtn) {
      const { ovAction, id } = actionBtn.dataset;
      if (ovAction === 'deduct') openDeductModal(id);
      else if (ovAction === 'weigh') openWeighModal(id);
      return;
    }
    const groupBtn = e.target.closest('button[data-ov-group]');
    if (groupBtn) {
      openSpoolGroupModal(groupBtn.dataset.ovGroup);
      return;
    }
    const spoolBtn = e.target.closest('button[data-ov-spool]');
    if (spoolBtn) openQuickSpoolModal(spoolBtn.dataset.ovSpool);
  });

  // Stock events
  document.getElementById('stockSearch').addEventListener('input', e => {
    stockSearchQuery = e.target.value;
    renderStock();
  });

  document.querySelectorAll('.mat-chip').forEach(c => {
    c.addEventListener('click', () => {
      stockFilterMat = c.dataset.mat;
      renderStock();
    });
  });

  document.getElementById('filterMin300').addEventListener('click', () => { stockFilterMin300 = !stockFilterMin300; renderStock(); });
  document.getElementById('filterLowOnly').addEventListener('click', () => { stockFilterLow = !stockFilterLow; renderStock(); });
  document.getElementById('filterStaleOnly').addEventListener('click', () => { stockFilterStale = !stockFilterStale; renderStock(); });

  function handleForecastAction(action, key) {
    const an = computeConsumptionAnalytics();
    const r = an.recommendations.find(x => x.key === key) || an.topGroups.find(x => x.key === key);
    if (!r) return;
    const recQty = Math.max(1, Number(r.recommendedQty) || 1);
    if (action === 'stat-to-buy') {
      pushUndoSnapshot();
      state.toBuy.unshift({
        id: 'B-' + Date.now(),
        kind: 'filament',
        priority: (r.estDaysLeft !== null && r.estDaysLeft <= 7) ? 'high' : 'med',
        platform: 'Pinduoduo',
        mat: r.mat,
        finish: r.finish,
        color: r.color,
        hex: safeHex(r.hex),
        brand: r.brand || 'Склад',
        cnQuery: '',
        qty: recQty,
        price: r.suggestedPrice || 2200,
        note: r.estDaysLeft !== null ? `Впрок (~${r.gramsPerWeek} г/нед, хватит на ${r.estDaysLeft} дн.)` : 'Впрок по расходу'
      });
      logAction('buy', `В план впрок: ${r.mat} ${r.color} ×${recQty} (${fmtNum((r.suggestedPrice || 0) * recQty)} ₸)`);
      saveState();
      renderActiveView();
      showToast(`${r.color}${recQty > 1 ? ` ×${recQty} шт.` : ''} добавлен в план закупок`, true);
    } else if (action === 'stat-order') {
      openOrderToTransitModal({
        kind: 'filament',
        mat: r.mat,
        finish: r.finish,
        color: r.color,
        hex: r.hex,
        brand: r.brand || 'Lan Bo Da Yin',
        qty: recQty,
        gramsPerRoll: 1000,
        price: r.suggestedPrice || 2200,
        platform: 'Pinduoduo',
        note: r.estDaysLeft !== null ? `Закупка впрок (~${r.gramsPerWeek} г/нед)` : 'Закупка впрок'
      });
    }
  }

  document.getElementById('stockList').addEventListener('click', e => {
    const pModeBtn = e.target.closest('button[data-stat-period-mode]');
    if (pModeBtn) {
      uiPrefs.statsPeriodMode = pModeBtn.dataset.statPeriodMode === 'month' ? 'month' : 'week';
      statsSelectedPeriodKey = '';
      saveUiPrefs();
      renderStatisticsStock();
      return;
    }
    const sMatBtn = e.target.closest('button[data-stat-mat]');
    if (sMatBtn) {
      statsMatFilter = sMatBtn.dataset.statMat || 'ALL';
      renderStatisticsStock();
      return;
    }
    const pBtn = e.target.closest('button[data-stat-period]');
    if (pBtn) {
      statsSelectedPeriodKey = pBtn.dataset.statPeriod || '';
      renderStatisticsStock();
      return;
    }
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'deduct') openDeductModal(id);
    else if (action === 'weigh') openWeighModal(id);
    else if (action === 'edit') openSpoolFormModal(id);
    else if (action === 'hw-dec1' || action === 'hw-dec5') {
      const h = state.hardware.find(x => x.id === id);
      if (!h) return;
      const step = action === 'hw-dec5' ? 5 : 1;
      const actual = Math.min(h.qty, step);
      if (!actual) { showToast('Остаток уже 0 шт.'); return; }
      pushUndoSnapshot();
      h.qty = Math.max(0, h.qty - step);
      recordDailyHardwareUsage(actual, actual * (Number(h.price) || 0));
      logAction('deduct', `Фурнитура ${h.name}: −${actual} шт. (ост. ${h.qty} шт.)`, { cost: actual * (Number(h.price) || 0), mat: 'Фурнитура', hwQty: actual });
      saveState();
      renderActiveView();
      showToast(`${h.name}: −${actual} шт. (ост. ${h.qty})`, true);
    } else if (action === 'hw-restock') openHwRestockModal(id);
    else if (action === 'hw-edit') openHardwareFormModal(id);
    else if (action === 'arch-edit') {
      const a = (state.archive || []).find(x => x.id === id);
      if (a) openArchiveSpoolModal(null, a);
    } else if (action === 'arch-reorder') {
      const a = (state.archive || []).find(x => x.id === id);
      if (a) {
        openOrderToTransitModal({
          kind: 'filament',
          mat: a.mat,
          finish: a.finish,
          color: a.color,
          hex: a.hex,
          brand: a.brand,
          qty: 1,
          gramsPerRoll: a.initial || 1000,
          price: a.price || 2200
        });
      }
    } else if (action === 'arch-del') {
      const a = (state.archive || []).find(x => x.id === id);
      if (!a) return;
      openConfirmModal('Удалить из архива?', `Запись «${a.brand} · ${a.color}» будет удалена из архива.`, 'Удалить', () => {
        pushUndoSnapshot();
        state.archive = (state.archive || []).filter(x => x.id !== id);
        saveState();
        renderActiveView();
        showToast('Запись удалена из архива', true);
      });
    } else if (action === 'stat-to-buy' || action === 'stat-order') {
      handleForecastAction(action, btn.dataset.key);
    }
  });

  // Buy events (including platform chips)
  document.getElementById('view-buy').addEventListener('click', e => {
    const platBtn = e.target.closest('button[data-buy-plat]');
    if (platBtn) {
      buyFilterPlatform = platBtn.dataset.buyPlat;
      renderBuy();
      return;
    }
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id, query } = btn.dataset;
    if (action === 'copy-cn') copyText(query, `Скопировано: ${query}`);
    else if (action === 'edit-buy') openAddBuyModal(id);
    else if (action === 'order-buy') {
      const b = state.toBuy.find(x => x.id === id);
      if (b) openOrderToTransitModal(b, b.id);
    } else if (action === 'order-from-stock') {
      const s = state.spools.find(x => x.id === id);
      if (s) {
        const an = computeConsumptionAnalytics();
        const k = normKey(s.mat, s.finish, s.color);
        const fc = an.recommendations.find(r => r.key === k);
        const recQty = fc ? Math.max(1, Number(fc.recommendedQty) || 1) : 1;
        openOrderToTransitModal({ kind: 'filament', mat: s.mat, finish: s.finish, color: s.color, hex: s.hex, brand: s.brand, qty: recQty, price: s.price, platform: 'Pinduoduo', note: `Пополнение ${s.id}` }, null);
      }
    } else if (action === 'order-from-hw') {
      const h = state.hardware.find(x => x.id === id);
      if (h) openOrderToTransitModal({ kind: 'hardware', hwId: h.id, name: h.name, qty: Math.max(1, h.min * 2 - h.qty), price: h.price, platform: h.platform || 'Pinduoduo', note: `Пополнение ${h.id}` }, null);
    } else if (action === 'order-from-part') {
      const p = (state.parts || []).find(x => x.id === id);
      if (p) openOrderToTransitModal({ kind: 'part', partId: p.id, name: p.name, compat: p.compat, qty: Math.max(1, Math.max(2, p.min * 2) - p.qty), price: p.price, platform: p.platform || 'Pinduoduo', note: `Пополнение ${p.id}` }, null);
    } else if (action === 'del-buy') {
      const b = state.toBuy.find(x => x.id === id);
      if (!b) return;
      const bLabel = b.kind === 'part' ? `${b.name} (Запчасть)` : (b.kind === 'hardware' ? `${b.name} (Фурнитура)` : `${b.color} (${b.mat})`);
      openConfirmModal('Удалить из корзины?', `Удалить позицию «${bLabel}» из плана закупок?`, 'Удалить', () => {
        pushUndoSnapshot();
        state.toBuy = state.toBuy.filter(x => x.id !== id);
        saveState();
        renderActiveView();
        showToast('Удалено из плана закупок', true);
      });
    } else if (action === 'dismiss-deficit') {
      const key = btn.dataset.key;
      if (!key) return;
      pushUndoSnapshot();
      state.dismissedDeficits = Array.from(new Set([...(state.dismissedDeficits || []), key]));
      saveState();
      renderActiveView();
      showToast('Уведомление скрыто', true);
    } else if (action === 'dismiss-forecast') {
      const key = btn.dataset.key;
      if (!key) return;
      pushUndoSnapshot();
      state.dismissedDeficits = Array.from(new Set([...(state.dismissedDeficits || []), 'fc:' + key]));
      saveState();
      renderActiveView();
      showToast('Рекомендация скрыта', true);
    } else if (action === 'stat-to-buy' || action === 'stat-order') {
      handleForecastAction(action, btn.dataset.key);
    }
  });

  // Transit events
  document.getElementById('transitList').addEventListener('click', e => {
    const openBtn = e.target.closest('button[data-tr-open]');
    if (openBtn) {
      openTransitQuickModal(openBtn.dataset.trOpen);
      return;
    }
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id, track } = btn.dataset;
    if (action === 'copy-track') copyText(track, `Трек скопирован: ${track}`);
    else if (action === 'edit-transit') {
      const t = state.transit.find(x => x.id === id);
      if (t) openOrderToTransitModal(t, null, t.id);
    } else if (action === 'receive-transit') openReceiveModal(id);
    else if (action === 'del-transit') {
      const t = state.transit.find(x => x.id === id);
      if (!t) return;
      const label = isNonFilamentKind(t.kind) ? t.name : t.color;
      openConfirmModal('Удалить заказ в пути?', `Удалить доставку «${label} × ${t.qty} шт.»?`, 'Удалить', () => {
        pushUndoSnapshot();
        state.transit = state.transit.filter(x => x.id !== id);
        saveState();
        renderActiveView();
        showToast('Заказ удалён', true);
      });
    }
  });

  document.addEventListener('click', e => {
    const ldBtn = e.target.closest('button[data-lead-days]');
    if (!ldBtn) return;
    const days = Number(ldBtn.dataset.leadDays) === 30 ? 30 : 21;
    uiPrefs.deliveryLeadDays = days;
    saveUiPrefs();
    renderActiveView();
    showToast(`Горизонт прогноза Pinduoduo: ${days} дн.`);
  });

  // Calculator events
  document.getElementById('calcPresetSelect').addEventListener('change', e => {
    const pid = e.target.value;
    activePresetId = pid;
    if (!pid) { renderCalc(); return; }
    const p = state.presets.find(x => x.id === pid);
    if (!p) return;
    state.calc = {
      ...state.calc,
      projectName: p.name,
      filaments: clone(p.filaments),
      hardware: clone(p.hardware),
      hours: p.hours,
      hourRate: p.hourRate,
      amortRate: Number.isFinite(Number(p.amortRate)) ? p.amortRate : 100,
      scrapPct: Number.isFinite(Number(p.scrapPct)) ? p.scrapPct : 5,
      markup: p.markup
    };
    const validIds = new Set(state.spools.map(s => s.id));
    const hadMissing = (p.filaments || []).some(f => f.spoolId && !validIds.has(f.spoolId));
    saveState();
    renderCalc();
    showToast(hadMissing ? `Пресет «${p.name}»: заменена удалённая катушка — проверьте цвета` : `Загружен пресет «${p.name}»`);
  });

  document.getElementById('calcSavePresetBtn').addEventListener('click', () => {
    const name = (state.calc.projectName || '').trim();
    if (!name) { showToast('Введите название проекта'); return; }
    const existing = state.presets.find(p => p.name.toLowerCase() === name.toLowerCase());
    const data = {
      id: existing ? existing.id : 'P-' + Date.now(),
      name,
      filaments: clone(state.calc.filaments),
      hardware: clone(state.calc.hardware),
      hours: state.calc.hours,
      hourRate: state.calc.hourRate,
      amortRate: state.calc.amortRate,
      scrapPct: state.calc.scrapPct,
      markup: state.calc.markup
    };
    if (existing) Object.assign(existing, data);
    else state.presets.unshift(data);
    activePresetId = data.id;
    saveState();
    renderCalc();
    showToast(`Пресет «${name}» сохранён`);
  });

  document.getElementById('calcDelPresetBtn').addEventListener('click', () => {
    if (!activePresetId) return;
    const target = state.presets.find(p => p.id === activePresetId);
    if (!target) return;
    openConfirmModal('Удалить пресет?', `Пресет «${target.name}» будет удалён из списка.`, 'Удалить', () => {
      pushUndoSnapshot();
      state.presets = state.presets.filter(p => p.id !== activePresetId);
      activePresetId = '';
      saveState();
      renderCalc();
      showToast('Пресет удалён', true);
    });
  });

  document.getElementById('calcProjectName').addEventListener('input', e => {
    state.calc.projectName = e.target.value;
    saveState();
  });

  ['calcHours', 'calcHourRate', 'calcAmortRate', 'calcScrap', 'calcQty', 'calcMarkup'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      state.calc.hours = Math.max(0, Number(document.getElementById('calcHours').value) || 0);
      state.calc.hourRate = Math.max(0, Number(document.getElementById('calcHourRate').value) || 0);
      state.calc.amortRate = Math.max(0, Number(document.getElementById('calcAmortRate').value) || 0);
      state.calc.scrapPct = Math.max(0, Math.min(90, Number(document.getElementById('calcScrap').value) || 0));
      state.calc.qty = Math.max(1, Math.round(Number(document.getElementById('calcQty').value) || 1));
      state.calc.markup = Math.max(0, Number(document.getElementById('calcMarkup').value) || 0);
      saveState();
      recalcTotals();
    });
  });

  document.getElementById('calcAddFilBtn').addEventListener('click', () => {
    if (state.calc.filaments.length >= 6) { showToast('Максимум 6 цветов в расчёте'); return; }
    state.calc.filaments.push({ spoolId: state.spools[0]?.id || '', grams: 50 });
    saveState();
    renderCalc();
  });

  document.getElementById('calcAddHwBtn').addEventListener('click', () => {
    state.calc.hardware.push({ hwId: '', name: 'Комплектующая', qty: 1, price: 500 });
    saveState();
    renderCalc();
  });

  document.getElementById('calcHwPresets').addEventListener('click', e => {
    const btn = e.target.closest('button[data-hw-stock-add]');
    if (!btn) return;
    const h = state.hardware.find(x => x.id === btn.dataset.hwStockAdd);
    if (!h) return;
    state.calc.hardware.push({ hwId: h.id, name: h.name, qty: 1, price: h.price });
    saveState();
    renderCalc();
  });

  document.getElementById('calcFilRows').addEventListener('input', e => {
    const sel = e.target.dataset.calcFilSelect;
    const gr = e.target.dataset.calcFilGrams;
    if (sel !== undefined) state.calc.filaments[Number(sel)].spoolId = e.target.value;
    if (gr !== undefined) state.calc.filaments[Number(gr)].grams = Math.max(0, Number(e.target.value) || 0);
    saveState();
    recalcTotals();
  });

  document.getElementById('calcFilRows').addEventListener('click', e => {
    const del = e.target.dataset.calcFilDel;
    if (del !== undefined) {
      state.calc.filaments.splice(Number(del), 1);
      saveState();
      renderCalc();
    }
  });

  document.getElementById('calcHwRows').addEventListener('change', e => {
    const sel = e.target.dataset.calcHwSelect;
    if (sel === undefined) return;
    const idx = Number(sel);
    const hwId = e.target.value;
    state.calc.hardware[idx].hwId = hwId;
    if (hwId) {
      const h = state.hardware.find(x => x.id === hwId);
      if (h) {
        state.calc.hardware[idx].name = h.name;
        state.calc.hardware[idx].price = h.price;
      }
    }
    saveState();
    renderCalc();
  });

  document.getElementById('calcHwRows').addEventListener('input', e => {
    const nm = e.target.dataset.calcHwName;
    const qt = e.target.dataset.calcHwQty;
    const pr = e.target.dataset.calcHwPrice;
    if (nm !== undefined) state.calc.hardware[Number(nm)].name = e.target.value;
    if (qt !== undefined) state.calc.hardware[Number(qt)].qty = Math.max(1, Number(e.target.value) || 1);
    if (pr !== undefined) state.calc.hardware[Number(pr)].price = Math.max(0, Number(e.target.value) || 0);
    saveState();
    recalcTotals();
  });

  document.getElementById('calcHwRows').addEventListener('click', e => {
    const del = e.target.dataset.calcHwDel;
    if (del !== undefined) {
      state.calc.hardware.splice(Number(del), 1);
      saveState();
      renderCalc();
    }
  });

  document.getElementById('calcCopyEstimateBtn').addEventListener('click', () => {
    const c = state.calc;
    const qty = Math.max(1, Number(c.qty) || 1);
    const title = (c.projectName || 'Проект 3D-печати').trim();
    const filLines = [];
    let plasticCost = 0;
    let totalGramsUnit = 0;
    c.filaments.forEach(row => {
      const sp = state.spools.find(s => s.id === row.spoolId);
      const g = Math.max(0, Number(row.grams) || 0);
      if (g <= 0) return;
      totalGramsUnit += g;
      const cost = sp ? g * spoolCostPerGram(sp) : 0;
      plasticCost += cost;
      const label = sp ? `${sp.mat} ${sp.color} (${sp.brand})` : 'Пластик';
      filLines.push(`  • ${label}: ${fmtNum(g)} г — ${fmtNum(cost)} ₸`);
    });

    const hwLines = [];
    let hwCost = 0;
    c.hardware.forEach(h => {
      const hq = Math.max(0, Number(h.qty) || 0);
      const hp = Math.max(0, Number(h.price) || 0);
      if (hq <= 0) return;
      const cost = hq * hp;
      hwCost += cost;
      hwLines.push(`  • ${h.name || 'Фурнитура'}: ${hq} шт. × ${fmtNum(hp)} ₸ = ${fmtNum(cost)} ₸`);
    });

    const hoursVal = Math.max(0, Number(c.hours) || 0);
    const elecRate = Math.max(0, Number(c.hourRate) || 0);
    const amortRate = Math.max(0, Number(c.amortRate) || 0);
    const elecCost = hoursVal * elecRate;
    const amortCost = hoursVal * amortRate;
    const machineCost = elecCost + amortCost;
    const scrapPct = Number.isFinite(Number(c.scrapPct)) ? Math.max(0, Number(c.scrapPct)) : 0;
    const unitCost = (plasticCost + machineCost) * (1 + scrapPct / 100) + hwCost;
    const markup = Math.max(0, Number(c.markup) || 0);
    const sellUnit = unitCost * (1 + markup / 100);
    const batchCost = unitCost * qty;
    const batchSell = sellUnit * qty;
    const batchProfit = batchSell - batchCost;

    const lines = [
      `СМЕТА: ${title} (партия ${qty} шт.)`,
      '',
      `1. Пластик (1 шт. — ${fmtNum(totalGramsUnit)} г / ${fmtNum(plasticCost)} ₸):`,
      ...(filLines.length ? filLines : ['  • Не указан']),
      ''
    ];
    if (hwLines.length) {
      lines.push(`2. Фурнитура (1 шт. — ${fmtNum(hwCost)} ₸):`, ...hwLines, '');
    }
    lines.push(
      `Печать: ${hoursVal} ч · Свет ${fmtNum(elecCost)} ₸ + Амортизация ${fmtNum(amortCost)} ₸ = ${fmtNum(machineCost)} ₸`,
      `Брак: ${scrapPct}% · Наценка: ${markup}%`,
      '',
      `Себестоимость (1 шт.): ${fmtNum(unitCost)} ₸`,
      `Цена продажи (1 шт.): ${fmtNum(sellUnit)} ₸`,
      `Итого партия (${qty} шт.): расход ${fmtNum(totalGramsUnit * qty)} г · себест. ${fmtNum(batchCost)} ₸ · сумма ${fmtNum(batchSell)} ₸ · прибыль +${fmtNum(batchProfit)} ₸`
    );
    copyText(lines.join('\n'), 'Смета скопирована в буфер');
  });

  document.getElementById('calcReserveBtn').addEventListener('click', () => {
    const { qty, plan } = getCalcPlanBySpool();
    if (!plan.length) { showToast('Укажите расход в граммах'); return; }
    pushUndoSnapshot();
    let totalRes = 0;
    let totalShort = 0;
    plan.forEach(({ sp, need }) => {
      sp.reserved = (Number(sp.reserved) || 0) + need;
      totalRes += need;
      if (sp.reserved > sp.net) totalShort += (sp.reserved - sp.net);
    });
    logAction('reserve', `Резерв «${state.calc.projectName || 'Проект'}» (${qty} шт.): ${totalRes} г`);
    saveState();
    renderActiveView();
    const msg = totalShort > 0
      ? `Резерв ${fmtNum(totalRes)} г (не хватает ${fmtNum(totalShort)} г — см. Докупить)`
      : `Зарезервировано ${fmtNum(totalRes)} г`;
    showToast(msg, true);
  });

  document.getElementById('calcDeductBtn').addEventListener('click', () => {
    const { qty, plan } = getCalcPlanBySpool();
    const hwTotals = new Map();
    state.calc.hardware.forEach(row => {
      if (row.hwId) {
        const need = Math.max(1, Number(row.qty) || 1) * qty;
        hwTotals.set(row.hwId, (hwTotals.get(row.hwId) || 0) + need);
      }
    });
    const hwPlan = [];
    hwTotals.forEach((need, hwId) => {
      const h = state.hardware.find(x => x.id === hwId);
      if (h) hwPlan.push({ h, need });
    });

    if (!plan.length && !hwPlan.length) { showToast('Укажите расход пластика или выберите фурнитуру со склада'); return; }

    const shortage = [];
    plan.forEach(({ sp, need }) => {
      if (sp.net < need) shortage.push(`${sp.id} (нужно ${need} г, есть ${sp.net} г)`);
    });
    hwPlan.forEach(({ h, need }) => {
      if (h.qty < need) shortage.push(`${h.name} (нужно ${need} шт., есть ${h.qty} шт.)`);
    });

    const executeDeduct = () => {
      pushUndoSnapshot();
      let actualGrams = 0;
      let actualHw = 0;
      plan.forEach(({ sp, need }) => {
        const actual = Math.min(sp.net, need);
        const cost = actual * spoolCostPerGram(sp);
        sp.net = Math.max(0, sp.net - need);
        recordSpoolConsumption(sp, actual);
        if (actual > 0) recordDailyFilamentUsage(sp, actual, { costOverride: cost });
        if (sp.reserved > 0) sp.reserved = Math.max(0, sp.reserved - actual);
        actualGrams += actual;
        if (actual > 0) {
          logAction('calc', `Партия «${state.calc.projectName || 'Проект'}» (${qty} шт.) · ${sp.id}: −${actual} г`, {
            grams: actual,
            cost,
            mat: sp.mat
          });
        }
      });
      hwPlan.forEach(({ h, need }) => {
        const actual = Math.min(h.qty, need);
        h.qty = Math.max(0, h.qty - need);
        actualHw += actual;
        if (actual > 0) {
          recordDailyHardwareUsage(actual, actual * (Number(h.price) || 0));
          logAction('deduct', `Партия «${state.calc.projectName || 'Проект'}» · 🔩 ${h.name}: −${actual} шт.`, { cost: actual * (Number(h.price) || 0), mat: 'Фурнитура', hwQty: actual });
        }
      });
      saveState();
      renderActiveView();
      const parts = [];
      if (actualGrams > 0) parts.push(`${fmtNum(actualGrams)} г`);
      if (actualHw > 0) parts.push(`фурнитура ${actualHw} шт.`);
      showToast(`Списано: ${parts.join(' + ')}`, true);
    };

    if (shortage.length) {
      openConfirmModal(
        'Нехватка на складе',
        `Недостаточно остатка: ${shortage.join(', ')}. Списать доступный остаток до 0?`,
        'Списать всё равно',
        executeDeduct
      );
    } else {
      executeDeduct();
    }
  });

  // Register Offline-First PWA Service Worker (v7.0)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=7.0.3').catch(() => {});
    });
  }

  // Init via Owner Session Check
  checkSession();
})();
