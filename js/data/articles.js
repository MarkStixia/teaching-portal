window.PORTAL = window.PORTAL || {};

window.PORTAL.ARTICLES = [
      {
        id: 'sql-joins',
        category: 'MySQL · Шпаргалка',
        readTime: '4 мин',
        title: 'Шпаргалка по видам JOIN, GROUP BY и HAVING в MySQL',
        summary: 'Как не путать INNER и LEFT JOIN, в каком порядке СУБД выполняет запрос и в чём принципиальная разница между WHERE и HAVING.',
        blocks: [
          {
            type: 'paragraph',
            text: 'СУБД выполняет инструкции не сверху вниз, а в строгом логическом порядке: `FROM / JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. Понимание этого порядка сразу снимает большинство ошибок с псевдонимами и агрегатами.'
          },
          {
            type: 'heading',
            text: '1. Сравнение основных видов JOIN'
          },
          {
            type: 'list',
            items: [
              '`INNER JOIN` — возвращает только те строки, у которых есть совпадение в обеих таблицах.',
              '`LEFT JOIN` — возвращает все строки из левой таблицы и совпадения из правой (если пары нет, справа будет `NULL`).',
              '`RIGHT JOIN` — зеркальный вариант `LEFT JOIN`, сохраняет все строки правой таблицы.',
              '`FULL OUTER JOIN` — в MySQL эмулируется через `LEFT JOIN ... UNION RIGHT JOIN ...`.'
            ]
          },
          {
            type: 'code',
            lang: 'MySQL',
            code: 'SELECT\n    u.id,\n    u.full_name,\n    COUNT(o.id) AS orders_count,\n    COALESCE(SUM(o.total_amount), 0) AS total_spent\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nGROUP BY u.id, u.full_name\nHAVING total_spent >= 1000\nORDER BY total_spent DESC;'
          },
          {
            type: 'heading',
            text: '2. Главное отличие WHERE от HAVING'
          },
          {
            type: 'paragraph',
            text: '`WHERE` отсеивает исходные строки ещё до группировки — в нём нельзя использовать `COUNT()`, `SUM()` или `AVG()`. `HAVING` применяется уже к готовым группам после `GROUP BY` и предназначен именно для фильтрации по агрегатным функциям.'
          }
        ]
      },
      {
        id: 'cte-triggers',
        category: 'MySQL · Продвинутый уровень',
        readTime: '5 мин',
        title: 'Временные таблицы, CTE (WITH), процедуры и триггеры — когда что использовать',
        summary: 'Практическое сравнение инструментов MySQL: что выбрать для сложного отчёта, а что — для автоматизации и аудита внутри базы.',
        blocks: [
          {
            type: 'list',
            items: [
              '**CTE (`WITH`)** — живёт только в рамках одного следующего запроса. Идеально для разбиения сложного `SELECT` на читаемые шаги.',
              '**Временная таблица (`CREATE TEMPORARY TABLE`)** — хранится до закрытия сессии. Выбирайте её, если промежуточный результат нужен в нескольких запросах подряд или требуется добавить индекс.',
              '**Хранимая процедура (`CREATE PROCEDURE`)** — переиспользуемый сценарий с параметрами `IN`, `OUT`, `INOUT`, вызываемый через `CALL`.',
              '**Триггер (`CREATE TRIGGER`)** — срабатывает автоматически на `BEFORE`/`AFTER` событиях `INSERT`, `UPDATE`, `DELETE`. Подходит для аудита и простых правил валидации.'
            ]
          },
          {
            type: 'code',
            lang: 'MySQL',
            code: 'DELIMITER //\n\nCREATE TRIGGER trg_users_after_update\nAFTER UPDATE ON users\nFOR EACH ROW\nBEGIN\n    IF OLD.balance <> NEW.balance THEN\n        INSERT INTO balance_logs (user_id, old_balance, new_balance)\n        VALUES (NEW.id, OLD.balance, NEW.balance);\n    END IF;\nEND //\n\nDELIMITER ;'
          }
        ]
      },
      {
        id: 'ef-wpf',
        category: 'Entity Framework · WPF',
        readTime: '4 мин',
        title: 'Подключение Entity Framework к SQL Server в WPF',
        summary: 'Чек-лист перед генерацией Database First, рабочая строка подключения и разбор типовых ошибок при первом запуске.',
        blocks: [
          {
            type: 'paragraph',
            text: 'Перед подключением модели данных убедитесь, что в каждой таблице SQL Server назначен `Primary Key`. Без первичного ключа Entity Framework либо проигнорирует таблицу, либо откроет её только для чтения.'
          },
          {
            type: 'heading',
            text: 'Пример строки подключения (EF Core / SQL Server)'
          },
          {
            type: 'code',
            lang: 'C#',
            code: 'protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)\n{\n    optionsBuilder.UseSqlServer(\n        "Server=.\\\\SQLEXPRESS;Database=DemoExamDB;Trusted_Connection=True;TrustServerCertificate=True;"\n    );\n}'
          },
          {
            type: 'list',
            items: [
              'Если Visual Studio ругается на SSL-сертификат — добавьте `TrustServerCertificate=True`.',
              'После изменения структуры таблиц в SSMS обновите модель из БД и выполните `Rebuild Solution`.',
              'Для подгрузки связанных таблиц в EF Core всегда используйте `.Include(x => x.NavigationProp)`.'
            ]
          }
        ]
      },
      {
        id: 'json-csv-import',
        category: 'SQL Server · Импорт',
        readTime: '3 мин',
        title: 'Импорт JSON и CSV в SQL Server (OPENJSON, BULK INSERT и мастер импорта)',
        summary: 'Быстрые способы перенести исходные файлы задания в таблицы без потери кириллицы и типов данных.',
        blocks: [
          {
            type: 'heading',
            text: '1. Импорт JSON через OPENJSON'
          },
          {
            type: 'code',
            lang: 'T-SQL',
            code: 'DECLARE @json NVARCHAR(MAX);\nSELECT @json = BulkColumn\nFROM OPENROWSET(BULK \'C:\\Exam\\users.json\', SINGLE_CLOB) AS raw;\n\nINSERT INTO Users (Login, Password, RoleID)\nSELECT Login, Password, RoleID\nFROM OPENJSON(@json)\nWITH (\n    Login NVARCHAR(50) \'$.login\',\n    Password NVARCHAR(100) \'$.password\',\n    RoleID INT \'$.roleId\'\n);'
          },
          {
            type: 'heading',
            text: '2. Импорт CSV через BULK INSERT'
          },
          {
            type: 'code',
            lang: 'T-SQL',
            code: 'BULK INSERT Products\nFROM \'C:\\Exam\\products.csv\'\nWITH (\n    FIRSTROW = 2,\n    FIELDTERMINATOR = \';\',\n    ROWTERMINATOR = \'\\n\',\n    CODEPAGE = \'65001\'\n);'
          },
          {
            type: 'paragraph',
            text: 'Параметр `CODEPAGE = \'65001\'` гарантирует корректное чтение UTF-8. Если файл открыт в Excel, сначала закройте его — иначе SQL Server вернёт ошибку доступа к файлу.'
          }
        ]
      },
      {
        id: 'exam-checklist',
        category: 'Демоэкзамен · Чек-лист',
        readTime: '4 мин',
        title: 'Чек-лист перед сдачей Демонстрационного экзамена',
        summary: 'Финальная проверка всех модулей за 15 минут до конца экзамена: БД, роли, поиск, CRUD и CAPTCHA.',
        blocks: [
          {
            type: 'list',
            items: [
              '**База данных:** все таблицы в 3НФ, настроены `Primary Key` и `Foreign Key`, сохранена ER-диаграмма и SQL-скрипт создания БД.',
              '**Авторизация и роли:** проверен вход под Администратором, Менеджером, Клиентом и в режиме Гостя; есть кнопка выхода на окно авторизации.',
              '**CAPTCHA:** появляется после первой неудачной попытки входа, корректно обновляется и блокирует вход на заданное время при ошибке.',
              '**Каталог:** работают поиск без учёта регистра, фильтрация и сортировка одновременно; для товаров без фото отображается заглушка.',
              '**CRUD:** добавление, редактирование и удаление работают без вылетов; нельзя удалить товар, который присутствует в заказах.',
              '**Чистота:** нет жёстких абсолютных путей к картинкам вида `C:\\Users\\Student\\Desktop\\...`, проект собирается без ошибок.'
            ]
          }
        ]
      }
    ];
