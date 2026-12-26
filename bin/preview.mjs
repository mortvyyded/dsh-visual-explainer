// Usage: node bin/preview.mjs [outDir] [theme] [lang: ru|en|zh]
// Renders one sample of every visual kind into SVG files and prints their sizes.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderVisual } from '../lib/kit.js';
import { SAMPLES_EN, SAMPLES_ZH } from './samples-i18n.mjs';

export const SAMPLES = {
  cards: {
    kind: 'cards',
    title: 'Готовность релиза',
    subtitle: 'Сводка по последнему прогону',
    items: [
      { label: 'Автоматические тесты', value: '68/68', hint: 'Все зелёные', tone: 'success' },
      { label: 'Покрытие', value: '84%', hint: '+6% за неделю', tone: 'info' },
      { label: 'Открытые дефекты', value: '3', hint: '1 блокирующий', tone: 'warning' },
      { label: 'Время сборки', value: '2:14', hint: 'Было 3:01', tone: 'neutral' },
    ],
  },
  checklist: {
    kind: 'checklist',
    title: 'План миграции',
    items: [
      { label: 'Аудит текущих сервисов', detail: 'Принят', status: 'done' },
      { label: 'Проектирование новой схемы', detail: 'Предварительно принят', status: 'active' },
      { label: 'Перенос данных', detail: 'Развёрнут, предстоит ревью', status: 'pending' },
    ],
    progress: { value: 0.72, label: '5 из 7 этапов завершены', tone: 'success' },
    footer: { left: 'UX-01', badge: 'Ожидает приёмки', tone: 'warning' },
  },
  hero: {
    kind: 'hero',
    heading: 'MIGRATION-01 — эксплуатационное наблюдение',
    value: '59 ч 39 мин',
    label: 'До окончания окна наблюдения',
    progress: 0.4,
    progressLeft: '23 декабря, 01:20',
    progressRight: '26 декабря, 01:20',
    footnote: 'Московское время. Истечение таймера не означает автоматическую успешную приёмку.',
  },
  bars: {
    kind: 'bars',
    title: 'Результаты программы',
    subtitle: '7 из 7 этапов завершены',
    unit: '',
    items: [
      { label: 'Gunsmith', value: 49, tone: 'info' },
      { label: 'PUBLISH-02', value: 56, tone: 'info' },
      { label: 'PUBLISH-04', value: 66, tone: 'info' },
      { label: 'PUBLISH-06', value: 68, tone: 'info' },
      { label: 'v0.1.1', value: 70, tone: 'success' },
    ],
  },
  timeline: {
    kind: 'timeline',
    title: 'Как устроен запрос',
    items: [
      { date: 'Шаг 1', title: 'Пользователь пишет сообщение', detail: 'Текст и вложения попадают в сессию', status: 'done' },
      { date: 'Шаг 2', title: 'Модель планирует ответ', detail: 'Решает, нужна ли схема для объяснения', status: 'done' },
      { date: 'Шаг 3', title: 'Вызов инструмента visual', detail: 'SVG-кит собирает картинку', status: 'active' },
      { date: 'Шаг 4', title: 'Картинка появляется в чате', detail: 'Markdown-ссылка на локальный SVG', status: 'pending' },
    ],
  },
  flow: {
    kind: 'flow',
    title: 'Поток обработки заказа',
    nodes: [
      { id: 'a', label: 'Заявка', detail: 'Форма на сайте', tone: 'info' },
      { id: 'b', label: 'Проверка', detail: 'Валидация и антифрод', tone: 'info' },
      { id: 'c', label: 'Оплата', detail: 'Эквайринг', tone: 'accent' },
      { id: 'd', label: 'Сборка', detail: 'Склад', tone: 'accent' },
      { id: 'e', label: 'Доставка', detail: 'Курьер', tone: 'success' },
    ],
  },
  flowHorizontal: {
    kind: 'flow',
    title: 'Проверка гипотезы',
    nodes: [
      { id: '1', label: 'Идея', tone: 'info' },
      { id: '2', label: 'Прототип', tone: 'accent' },
      { id: '3', label: 'Метрики', tone: 'warning' },
      { id: '4', label: 'Релиз', tone: 'success' },
    ],
    edges: [
      { from: '1', to: '2' },
      { from: '2', to: '3', label: '2 недели' },
      { from: '3', to: '4', label: 'если рост' },
    ],
  },
  architecture: {
    kind: 'architecture',
    title: 'Архитектура генерации визуала',
    columns: [
      {
        title: 'МОДЕЛЬ',
        items: [
          { id: 'spec', label: 'JSON-спека', detail: 'тип, данные, подписи', status: 'info' },
        ],
      },
      {
        title: 'ПЛАГИН DSH',
        items: [
          { id: 'tool', label: 'Инструмент visual', detail: 'валидация и выбор темы', status: 'info' },
          { id: 'kit', label: 'SVG-кит', detail: '14 типов визуалов', status: 'success' },
          { id: 'store', label: 'Хранилище', detail: '~/.dsh/visuals/*.svg', status: 'success' },
        ],
      },
      {
        title: 'ЧАТ',
        items: [
          { id: 'md', label: 'Markdown-картинка', detail: '![...](<file.svg>)', status: 'success' },
        ],
      },
    ],
    links: [
      { from: 'spec', to: 'tool' },
      { from: 'tool', to: 'kit' },
      { from: 'kit', to: 'store' },
      { from: 'store', to: 'md' },
    ],
  },
  compare: {
    kind: 'compare',
    title: 'Сравнение вариантов',
    options: [
      {
        title: 'SVG-кит',
        subtitle: 'Локально, без зависимостей',
        tone: 'success',
        points: [
          { mark: 'plus', text: 'Работает офлайн' },
          { mark: 'plus', text: 'Любой язык из коробки' },
          { mark: 'plus', text: 'Воспроизводимо' },
          { mark: 'minus', text: 'Нужен вызов инструмента' },
        ],
      },
      {
        title: 'Mermaid-плагин',
        subtitle: 'Из коробки, но только схемы',
        tone: 'neutral',
        points: [
          { mark: 'plus', text: 'Ноль кода' },
          { mark: 'minus', text: 'Не умеет карточки и метрики' },
          { mark: 'minus', text: 'Свой стиль на каждый блок' },
        ],
      },
    ],
  },
  table: {
    kind: 'table',
    title: 'Сравнение хранилищ',
    subtitle: 'Что выбрать для сервиса заметок с поиском',
    columns: ['Критерий', 'PostgreSQL', 'MongoDB', 'SQLite'],
    rows: [
      ['Транзакции', { text: 'Да', mark: 'plus', tone: 'success' }, { text: 'Да', mark: 'plus', tone: 'success' }, { text: 'Да', mark: 'plus', tone: 'success' }],
      ['Полнотекстовый поиск', { text: 'Встроенный, GIN', tone: 'success' }, { text: 'Свой ранжировщик', tone: 'warning' }, 'FTS5'],
      ['Горизонтальное масштабирование', { text: 'Сложнее', mark: 'minus', tone: 'warning' }, { text: 'Из коробки', mark: 'plus', tone: 'success' }, { text: 'Нет', mark: 'minus', tone: 'danger' }],
      ['Гибкая схема', 'JSONB', 'Документы', { text: 'Нет', mark: 'minus', tone: 'danger' }],
      ['Сложность эксплуатации', 'Средняя', { text: 'Высокая', tone: 'warning' }, { text: 'Низкая', tone: 'success' }],
      ['Итог для заметок', { text: 'Рекомендуем', tone: 'success' }, { text: 'Если документов много', tone: 'warning' }, 'Для прототипа'],
    ],
    caption: 'PostgreSQL — выбор по умолчанию; MongoDB уместна при документной модели и шардировании.',
  },
  quadrant: {
    kind: 'quadrant',
    title: 'Матрица приоритетов',
    subtitle: 'Что делать в следующем спринте',
    xAxis: { left: 'Мало усилий', right: 'Много усилий' },
    yAxis: { top: 'Высокий эффект', bottom: 'Низкий эффект' },
    quadrants: [
      { title: 'Быстрые победы', detail: 'Делать сразу', tone: 'success', points: ['Кэш заголовков', 'Оптимизация N+1', 'Автопостроение отчёта'] },
      { title: 'Крупные проекты', detail: 'Планировать', tone: 'info', points: ['Шардирование БД', 'Новый движок экспорта'] },
      { title: 'Заполнители', detail: 'По остаточному принципу', tone: 'neutral', points: ['Автоформатирование'] },
      { title: 'Ловушки', detail: 'Отказаться', tone: 'danger', points: ['Ручной деплой', 'Самописная очередь'] },
    ],
    caption: 'Оценки субъективные: эффект — по влиянию на пользователя, усилия — по времени команды.',
  },
  tree: {
    kind: 'tree',
    title: 'Структура платформы',
    subtitle: 'Три уровня: команды → сервисы → зоны ответственности',
    root: { label: 'Платформа', detail: 'Единая точка входа', tone: 'info' },
    branches: [
      {
        label: 'Клиенты',
        detail: 'Что видит пользователь',
        tone: 'info',
        children: [
          { label: 'Веб-приложение', detail: 'React, SSR' },
          { label: 'Мобильное', detail: 'iOS / Android' },
          { label: 'Публичное API', detail: 'REST + Webhooks' },
        ],
      },
      {
        label: 'Сервисы',
        detail: 'Доменная логика',
        tone: 'success',
        children: [
          { label: 'Авторизация', detail: 'SSO, роли' },
          { label: 'Заказы', detail: 'Оформление и статусы' },
          { label: 'Платежи', detail: 'Эквайринг, возвраты' },
          { label: 'Уведомления', detail: 'Email, push' },
        ],
      },
      {
        label: 'Данные',
        detail: 'Хранение и согласованность',
        tone: 'warning',
        children: [
          { label: 'PostgreSQL', detail: 'Основные данные' },
          { label: 'Redis', detail: 'Кэш и сессии' },
          { label: 'S3', detail: 'Файлы и документы' },
        ],
      },
    ],
  },
  sequence: {
    kind: 'sequence',
    title: 'Оформление заказа',
    subtitle: 'Проверка из API-шлюза',
    participants: [
      { id: 'client', label: 'Клиент', tone: 'info' },
      { id: 'api', label: 'API-шлюз', tone: 'success' },
      { id: 'orders', label: 'Сервис заказов' },
      { id: 'pay', label: 'Платёжный шлюз', tone: 'warning' },
    ],
    messages: [
      { from: 'client', to: 'api', label: 'POST /orders', detail: 'товар и адрес' },
      { from: 'api', to: 'orders', label: 'Создать заказ', detail: 'проверка остатков' },
      { from: 'orders', to: 'api', label: 'Черновик заказа', dashed: true },
      { from: 'api', to: 'pay', label: 'Запросить платёж', detail: 'сумма и валюта' },
      { from: 'pay', to: 'api', label: 'Подтверждение', dashed: true },
      { from: 'pay', to: 'pay', label: 'Повторная попытка', detail: 'если таймаут', dashed: true },
      { from: 'api', to: 'client', label: '201 Created', detail: 'номер заказа', dashed: true },
    ],
  },
  scorecard: {
    kind: 'scorecard',
    title: 'Оценка результатов аудита',
    subtitle: 'Независимая проверка от 25 декабря',
    items: [
      { label: 'Критические', value: '1', hint: 'P0', tone: 'danger' },
      { label: 'Существенные', value: '5', hint: 'P1', tone: 'warning' },
      { label: 'Некритические', value: '6', hint: 'P2', tone: 'info' },
      { label: 'Улучшения', value: '1', hint: 'P3', tone: 'neutral' },
    ],
    segments: [
      { label: 'Критические', value: 1, tone: 'danger' },
      { label: 'Существенные', value: 5, tone: 'warning' },
      { label: 'Некритические', value: 6, tone: 'info' },
      { label: 'Улучшения', value: 1, tone: 'neutral' },
    ],
    footer: { left: 'Автопроверки: 239 / 241', badge: 'Успешность 99,17%', tone: 'success' },
    caption: 'Высокий процент пройденных тестов не отменяет обнаруженных дефектов в непокрытых сценариях.',
  },
  gantt: {
    kind: 'gantt',
    title: 'План релиза 1.5',
    subtitle: 'Длительность этапов, недели от старта',
    unit: 'нед.',
    items: [
      { label: 'Аудит и требования', start: 0, end: 2, detail: '2 недели', tone: 'info' },
      { label: 'Архитектура', start: 1.5, end: 4, detail: '2,5 недели', tone: 'info' },
      { label: 'Разработка ядра', start: 3.5, end: 9, detail: '5,5 недели', tone: 'success' },
      { label: 'Интеграция', start: 8, end: 11, detail: '3 недели', tone: 'warning' },
      { label: 'Стабилизация', start: 10.5, end: 13, detail: '2,5 недели', tone: 'warning' },
      { label: 'Приёмка', start: 13, end: 14, detail: '1 неделя', tone: 'success' },
    ],
    marker: { at: 12.5, label: 'Код-фриз', tone: 'danger' },
    caption: 'Даты ориентировочные; код-фриз за 1,5 недели до приёмки.',
  },
};

export const SAMPLE_SETS = { ru: SAMPLES, en: SAMPLES_EN, zh: SAMPLES_ZH };

export function renderSamples(outDir, theme = 'dark', lang = 'ru') {
  const set = SAMPLE_SETS[lang] || SAMPLES;
  mkdirSync(outDir, { recursive: true });
  const out = [];
  for (const [name, spec] of Object.entries(set)) {
    const res = renderVisual(spec, { theme });
    const file = resolve(outDir, `${name}.svg`);
    writeFileSync(file, res.svg, 'utf8');
    out.push({ name, file, width: res.width, height: res.height });
    console.log(`${name}: ${res.width}x${res.height} -> ${file}`);
  }
  return out;
}

if (process.argv[1] && /preview\.mjs$/.test(process.argv[1])) {
  const outDir = resolve(process.argv[2] || 'out');
  const theme = process.argv[3] || 'dark';
  const lang = process.argv[4] || 'ru';
  renderSamples(outDir, theme, lang);
}
