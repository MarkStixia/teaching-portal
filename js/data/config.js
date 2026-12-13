window.PORTAL = window.PORTAL || {};

window.PORTAL.TABS = [
  { id: 'all', label: 'Все уроки' },
  { id: 'db', label: 'БД' },
  { id: 'demo2024', label: 'Демка 2024' },
  { id: 'demo2026', label: 'Демка 2026' },
  { id: 'articles', label: 'Статьи и шпаргалки' },
  { id: 'tips', label: 'Подсказки студентам' }
];

window.PORTAL.QUICK_TAGS = ['MySQL', 'SQL', 'JOIN', 'C#', 'WPF', 'EF Core'];

window.PORTAL.TAG_GROUPS = [
  {
    title: 'SQL и базы данных',
    tags: ['SQL', 'MySQL', 'DDL', 'DML', 'Таблицы', 'JOIN', 'GROUP BY', 'Dates', 'CASE', 'CTE', 'IF/ELSE', 'Procedures', 'Triggers', 'UNION', 'Transactions']
  },
  {
    title: 'C# и WPF',
    tags: ['C#', 'WPF', 'XAML', 'UI', 'EF Core', 'CRUD', 'Auth', 'Roles', 'CAPTCHA', 'Search']
  },
  {
    title: 'Инструменты и данные',
    tags: ['SSMS', 'Setup', 'JSON', 'Import']
  }
];

window.PORTAL.PAGE_SIZE = 6;

window.PORTAL.STORAGE = {
  DONE_KEY: 'dbcode_done_v1',
  LEGACY_DONE_KEY: 'dimka_portal_done_v2',
  THEME_KEY: 'dbcode_theme_v1',
  VIEW_KEY: 'dbcode_view_v1'
};

window.PORTAL.LEGAL_BLOCKS = [
  {
    type: 'heading',
    text: '1. Назначение портала'
  },
  {
    type: 'paragraph',
    text: 'Учебный портал **dbcode.ru** — бесплатный образовательный каталог видеоуроков, конспектов и шпаргалок по базам данных (MySQL / SQL Server), C#, Entity Framework, WPF и подготовке к демонстрационному экзамену.'
  },
  {
    type: 'heading',
    text: '2. Персональные данные и cookies'
  },
  {
    type: 'paragraph',
    text: 'Сайт не собирает персональные данные, не требует регистрации и не использует рекламные трекеры. Отметки о пройденных уроках, выбранный режим отображения и тема оформления сохраняются исключительно локально в `localStorage` вашего браузера.'
  },
  {
    type: 'heading',
    text: '3. Внешние площадки и материалы'
  },
  {
    type: 'paragraph',
    text: 'Видеозаписи размещены на внешних платформах VK Видео и YouTube; при переходе по ссылкам действуют правила соответствующих сервисов. Все примеры SQL и C# предоставляются для учебных целей.'
  }
];
