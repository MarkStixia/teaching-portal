window.PORTAL = window.PORTAL || {};

window.PORTAL.LESSONS = [
      {
        id: 'db-1',
        categoryId: 'db',
        category: 'БД',
        num: '01',
        title: 'Урок 1 - Создание базы данных, типы данных и таблицы',
        tags: ['MySQL', 'DDL', 'Таблицы'],
        vk: 'https://vkvideo.ru/video-114116191_456239027?list=ln-D3QglIshoZ7bP8LKwu',
        yt: 'https://youtu.be/pNLmpmdFXbY',
        notes: {
          dbContext: 'online_shop (таблица users)',
          theory: [
            {
              type: 'list',
              items: [
                '**Создание БД и выбор контекста:** команда `CREATE DATABASE IF NOT EXISTS online_shop;` создаёт базу и защищает скрипт от ошибки, если БД уже существует. Команда `USE online_shop;` переключает активный контекст, чтобы все дальнейшие запросы выполнялись именно в этой базе. Каждая SQL-инструкция завершается `;`.',
                '**Правила именования:** в названиях баз, таблиц и столбцов запрещены пробелы и дефисы. В MySQL стандартом считается `snake_case` — строчные буквы через нижнее подчёркивание (`online_shop`, `full_name`, `created_at`).'
              ]
            },
            {
              type: 'subheading',
              text: 'Основные типы данных MySQL'
            },
            {
              type: 'table',
              headers: ['Группа', 'Тип', 'Когда использовать'],
              rows: [
                ['Целые числа', '`TINYINT`, `SMALLINT`, `INT`, `BIGINT`', 'ID, возраст, счётчики. Модификатор `UNSIGNED` убирает отрицательные значения и удваивает максимум (`INT UNSIGNED` ≈ 4 млрд — достаточно для большинства систем; `BIGINT` — для мессенджеров и высоконагруженных логов).'],
                ['Дробные числа', '`DECIMAL(10, 2)`', 'Деньги и точные расчёты (всего 10 цифр, 2 после запятой). `FLOAT` и `DOUBLE` подходят только для координат и измерений — они накапливают погрешность (`0.1 + 0.2 != 0.3`).'],
                ['Строки', '`CHAR(N)`, `VARCHAR(N)`, `TEXT`', '`CHAR` — фиксированная длина (коды валют, ISO-коды); `VARCHAR` — переменная длина до N символов (email, ФИО); `TEXT` / `MEDIUMTEXT` / `LONGTEXT` — длинные описания.'],
                ['Даты и время', '`DATE`, `DATETIME`, `TIME`, `TIMESTAMP`', '`DATE` — только дата; `DATETIME` — дата и время без привязки к часовому поясу; `TIMESTAMP` — хранится в UTC (32-bit, диапазон до 2038 года).'],
                ['Прочие', '`BOOLEAN`, `ENUM`, `JSON`', '`BOOLEAN` (синоним `TINYINT(1)`) — флаги `TRUE`/`FALSE`; `ENUM` — фиксированный список допустимых значений; `JSON` — структурированные данные.']
              ]
            },
            {
              type: 'subheading',
              text: 'Ограничения столбцов (Constraints) и вставка данных'
            },
            {
              type: 'list',
              items: [
                '`PRIMARY KEY` — первичный ключ таблицы; автоматически включает `NOT NULL` и `UNIQUE`.',
                '`AUTO_INCREMENT` — автоматическая нумерация (`1, 2, 3...`); счётчик не сбрасывается после удаления строк.',
                '`NOT NULL`, `UNIQUE`, `CHECK (...)` — запрещают пустые значения, дубликаты и проверяют бизнес-условия на уровне БД.',
                '`DEFAULT` — задаёт значение по умолчанию, включая системные функции вроде `CURRENT_TIMESTAMP`.',
                '**Вставка записей (`INSERT INTO`):** всегда явно перечисляйте список заполняемых столбцов, пропуская `id` (автоинкремент) и `created_at` (значение по умолчанию). За один запрос можно вставить сразу несколько строк через запятую.'
              ]
            }
          ],
          examples: [
            {
              title: 'Создание базы данных online_shop и таблицы users',
              lang: 'MySQL',
              code: 'CREATE DATABASE IF NOT EXISTS online_shop\n    CHARACTER SET utf8mb4\n    COLLATE utf8mb4_unicode_ci;\n\nUSE online_shop;\n\nCREATE TABLE IF NOT EXISTS users (\n    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,\n    email VARCHAR(200) NOT NULL UNIQUE,\n    full_name VARCHAR(100) NOT NULL,\n    age TINYINT UNSIGNED CHECK (age IS NULL OR age >= 18),\n    balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,\n    role ENUM(\'покупатель\', \'менеджер\', \'админ\') NOT NULL DEFAULT \'покупатель\',\n    is_active BOOLEAN NOT NULL DEFAULT TRUE,\n    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n);'
            },
            {
              title: 'Вставка одной и нескольких записей в таблицу',
              lang: 'MySQL',
              code: 'INSERT INTO users (email, full_name, age, balance, role, is_active)\nVALUES\n    (\'test@mail.ru\', \'Иванов Иван Иванович\', 20, 0.00, \'админ\', TRUE),\n    (\'petrov@mail.ru\', \'Петров Пётр\', 28, 1500.00, \'покупатель\', TRUE);'
            }
          ],
          mistakes: [
            {
              title: 'Использование FLOAT или DOUBLE для цен и баланса',
              text: 'Из-за двоичного представления чисел с плавающей точкой появляются погрешности вроде `0.30000000000000004`. Для денежных сумм всегда применяйте `DECIMAL(M, D)`.'
            },
            {
              title: 'Ожидание сброса AUTO_INCREMENT после DELETE',
              text: 'Если удалить запись с `id = 3` из пяти строк, следующая вставленная строка получит `id = 6`, а не `3`. Это штатное поведение СУБД для сохранения целостности внешних ссылок.'
            },
            {
              title: 'Нарушение CHECK или ENUM при вставке',
              text: 'Передача значения `\'admin\'` вместо `\'админ\'` для `ENUM` или `age = 8` при ограничении `age >= 18` приведёт к отклонению всего `INSERT` с ошибкой.'
            },
            {
              title: 'Забытая команда USE online_shop',
              text: 'Если не переключить контекст базы перед `CREATE TABLE`, MySQL вернёт ошибку `No database selected`.'
            }
          ],
          extras: [
            {
              title: 'Кодировка utf8mb4 по умолчанию',
              text: 'Всегда указывайте `CHARACTER SET utf8mb4` и `COLLATE utf8mb4_unicode_ci` при создании БД, чтобы корректно сохранялись кириллица, любые национальные алфавиты и спецсимволы.'
            },
            {
              title: 'Почему роли в реальных проектах выносят в отдельную таблицу',
              text: 'Добавление нового значения в `ENUM` требует выполнения `ALTER TABLE`, что способно заблокировать крупную таблицу. В продакшене для ролей и статусов создают отдельный справочник `roles` и связывают его через внешний ключ.'
            },
            {
              title: 'Кавычки в MySQL',
              text: 'Строковые значения всегда пишутся в одинарных кавычках `\'текст\'`, а имена таблиц и полей при совпадении с зарезервированными словами (например, `order`) экранируются обратными кавычками `` `order` ``.'
            }
          ]
        }
      },
      {
        id: 'db-2',
        categoryId: 'db',
        category: 'БД',
        num: '02',
        title: 'Урок 2 - SELECT, WHERE, UPDATE, DELETE, ALTER TABLE, FOREIGN KEY и INNER JOIN',
        tags: ['MySQL', 'DML', 'JOIN'],
        vk: 'https://vkvideo.ru/video-114116191_456239028?list=ln-iZESxMaLieFUCFzJat',
        yt: 'https://youtu.be/5OIY74wUKY8',
        notes: {
          dbContext: 'online_shop (таблицы users и orders)',
          theory: [
            {
              type: 'list',
              items: [
                '**Выборка данных (`SELECT`):** запись `SELECT *` удобна только для быстрого осмотра таблицы; в рабочих запросах всегда перечисляйте конкретные столбцы.',
                '**Фильтрация, сортировка и лимит:** `WHERE` задаёт условия отбора с логическими операторами `AND` и `OR`; `ORDER BY col DESC` сортирует по убыванию (`ASC` — по возрастанию, используется по умолчанию); `LIMIT N` ограничивает число возвращаемых строк.',
                '**Изменение и удаление данных:** `UPDATE таблица SET поле = значение WHERE условие;` обновляет выбранные строки, а `DELETE FROM таблица WHERE условие;` удаляет их.',
                '**Изменение структуры таблицы (`ALTER TABLE`):** позволяет развивать схему без пересоздания таблицы — добавлять столбцы (`ADD COLUMN ... AFTER ...`), менять их тип или длину (`MODIFY COLUMN`) и удалять ненужные (`DROP COLUMN`).'
              ]
            },
            {
              type: 'subheading',
              text: 'Внешние ключи (FOREIGN KEY) и объединение INNER JOIN'
            },
            {
              type: 'list',
              items: [
                '**Ссылочная целостность (`FOREIGN KEY`):** связывает дочернюю таблицу с родительской и не позволяет вставить заказ с несуществующим `user_id`. Тип данных внешнего ключа обязан в точности совпадать с первичным ключом (включая модификатор `UNSIGNED`).',
                '`ON DELETE RESTRICT` — запрещает удаление пользователя, если за ним уже числятся заказы.',
                '`ON UPDATE CASCADE` — при изменении `users.id` автоматически обновляет связанное значение `orders.user_id`.',
                '**`INNER JOIN` (можно писать просто `JOIN`):** возвращает только те строки, для которых нашлось совпадение по условию `ON` в обеих таблицах. Псевдонимы столбцов в выдаче задаются через `AS`.'
              ]
            }
          ],
          examples: [
            {
              title: 'Выборка с фильтрацией, сортировкой и ограничением',
              lang: 'MySQL',
              code: 'SELECT id, full_name, email, balance\nFROM users\nWHERE is_active = TRUE AND balance >= 0\nORDER BY balance DESC\nLIMIT 10;'
            },
            {
              title: 'Обновление баланса и удаление записи с WHERE',
              lang: 'MySQL',
              code: 'UPDATE users\nSET balance = balance + 500\nWHERE email = \'test@mail.ru\';\n\nDELETE FROM users\nWHERE id = 1;'
            },
            {
              title: 'Эволюция структуры таблицы через ALTER TABLE',
              lang: 'MySQL',
              code: 'ALTER TABLE users ADD COLUMN phone VARCHAR(20) NULL AFTER full_name;\nALTER TABLE users MODIFY COLUMN phone VARCHAR(30) NULL;\nALTER TABLE users DROP COLUMN phone;'
            },
            {
              title: 'Создание таблицы orders с FOREIGN KEY и запрос с INNER JOIN',
              lang: 'MySQL',
              code: 'CREATE TABLE IF NOT EXISTS orders (\n    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,\n    user_id INT UNSIGNED NOT NULL,\n    total_amount DECIMAL(10, 2) NOT NULL,\n    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n    CONSTRAINT fk_orders_user\n        FOREIGN KEY (user_id) REFERENCES users(id)\n        ON DELETE RESTRICT\n        ON UPDATE CASCADE\n);\n\nSELECT\n    orders.id AS order_id,\n    users.full_name,\n    users.email,\n    orders.total_amount,\n    orders.created_at\nFROM orders\nINNER JOIN users ON orders.user_id = users.id;'
            }
          ],
          mistakes: [
            {
              title: 'Запуск UPDATE или DELETE без условия WHERE',
              text: 'Запрос изменит или уничтожит все строки таблицы. Безопасная привычка: сначала выполните `SELECT * FROM ... WHERE ...` с тем же условием, проверьте список строк и только затем запускайте `UPDATE` или `DELETE`.'
            },
            {
              title: 'Ошибка Error 3780 при создании FOREIGN KEY',
              text: 'Возникает из-за несовпадения типов связываемых колонок. Чаще всего в `users.id` указан `INT UNSIGNED`, а в `orders.user_id` забывают добавить `UNSIGNED`.'
            },
            {
              title: 'Забытые скобки при смешивании AND и OR',
              text: 'Оператор `AND` имеет более высокий приоритет, чем `OR`. Всегда группируйте условия скобками явно: `WHERE is_active = 1 AND (role = \'админ\' OR balance > 1000)`.'
            },
            {
              title: 'Сравнение с NULL через оператор =',
              text: 'Выражение `WHERE phone = NULL` всегда возвращает пустой результат. Для проверки на отсутствие значения используйте `IS NULL` или `IS NOT NULL`.'
            }
          ],
          extras: [
            {
              title: 'Добавление FOREIGN KEY в уже существующую таблицу',
              text: 'Если таблицу создали без внешнего ключа, его можно добавить позже командой `ALTER TABLE orders ADD CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE;`.'
            },
            {
              title: 'Режим ON DELETE SET NULL',
              text: 'Удобен, когда при удалении родительской записи (например, категории) дочерние записи нужно сохранить — ссылка просто станет `NULL`. Важно, чтобы столбец внешнего ключа допускал `NULL`.'
            },
            {
              title: 'Постраничная навигация (пагинация)',
              text: 'Связка `LIMIT 10 OFFSET 20` позволяет пропустить первые 20 строк и вернуть следующие 10 — базовый приём для вывода страниц каталога.'
            }
          ]
        }
      },
      {
        id: 'db-3',
        categoryId: 'db',
        category: 'БД',
        num: '03',
        title: 'Урок 3 - Виды JOIN, Group By, Having, и агрегатные функции',
        tags: ['MySQL', 'JOIN', 'GROUP BY'],
        vk: 'https://vkvideo.ru/video-114116191_456239029?list=ln-ZRf8puALHZqePnetZ0',
        yt: 'https://youtu.be/zITIVDdXcYA',
        notes: {
          dbContext: 'online_shop (таблицы users и orders)',
          theory: [
            {
              type: 'paragraph',
              text: 'Табличные псевдонимы (`FROM users u LEFT JOIN orders o`) сокращают длинные запросы и делают обращение к одноимённым столбцам вроде `id` однозначным и читаемым.'
            },
            {
              type: 'subheading',
              text: 'Сравнение всех видов JOIN'
            },
            {
              type: 'table',
              headers: ['Вид JOIN', 'Что возвращает', 'Типичный сценарий'],
              rows: [
                ['`INNER JOIN` (`JOIN`)', 'Только совпавшие пары строк из обеих таблиц', 'Список заказов вместе с данными покупателей'],
                ['`LEFT JOIN`', 'Все строки левой таблицы + совпадения справа (иначе `NULL`)', 'Все пользователи, включая тех, кто ещё не делал заказов'],
                ['`RIGHT JOIN`', 'Все строки правой таблицы + совпадения слева', 'Используется редко — обычно таблицы меняют местами и пишут `LEFT JOIN`'],
                ['`CROSS JOIN`', 'Декартово произведение (каждая × каждая, без `ON`)', 'Генерация комбинаций: размер × цвет, тариф × период'],
                ['`FULL OUTER JOIN`', 'Все совпадения + одиночные строки слева и справа', 'В MySQL нет отдельного ключевого слова — эмулируется через `LEFT JOIN ... UNION RIGHT JOIN ...`']
              ]
            },
            {
              type: 'subheading',
              text: 'Агрегатные функции, GROUP BY и HAVING'
            },
            {
              type: 'list',
              items: [
                '**Агрегатные функции** сворачивают набор строк в одно значение: `COUNT(*)` (все строки), `COUNT(col)` (не-`NULL` значения), `SUM`, `AVG`, `MIN`, `MAX`, `GROUP_CONCAT` (склейка значений группы в одну строку). Все агрегаты, кроме `COUNT(*)`, игнорируют `NULL`.',
                '**`GROUP BY`** разбивает выборку на группы и считает агрегаты отдельно для каждой группы. В строгом режиме MySQL (`ONLY_FULL_GROUP_BY`) все неагрегированные колонки из `SELECT` обязаны присутствовать в `GROUP BY`.',
                '**`COALESCE(значение, 0)`** подставляет `0` вместо `NULL` — незаменимо в отчётах после `LEFT JOIN`.',
                '**`WHERE` против `HAVING`:** `WHERE` фильтрует отдельные строки **до** группировки, а `HAVING` фильтрует уже готовые группы и результаты агрегатных функций **после** группировки.',
                '**Порядок написания запроса:** `SELECT` → `FROM / JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `ORDER BY` → `LIMIT`.'
              ]
            }
          ],
          examples: [
            {
              title: 'Статистика по каждому пользователю (LEFT JOIN + GROUP BY + HAVING)',
              lang: 'MySQL',
              code: 'SELECT\n    u.id,\n    u.full_name,\n    COUNT(o.id) AS orders_count,\n    COALESCE(SUM(o.total_amount), 0) AS total_spent,\n    MAX(o.total_amount) AS max_order_amount\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nGROUP BY u.id, u.full_name\nHAVING total_spent >= 1000\nORDER BY total_spent DESC;'
            },
            {
              title: 'Общие сводные показатели по таблице orders',
              lang: 'MySQL',
              code: 'SELECT\n    COUNT(*) AS order_count,\n    COUNT(user_id) AS linked_orders,\n    SUM(total_amount) AS revenue_sum,\n    AVG(total_amount) AS avg_check,\n    MIN(total_amount) AS min_order,\n    MAX(total_amount) AS max_order\nFROM orders;'
            },
            {
              title: 'Поиск пользователей без заказов (Anti-Join) и эмуляция FULL OUTER JOIN',
              lang: 'MySQL',
              code: 'SELECT u.id, u.full_name, o.id AS order_id\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nWHERE o.id IS NULL;\n\nSELECT u.id AS user_id, o.id AS order_id\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nUNION\nSELECT u.id AS user_id, o.id AS order_id\nFROM users u\nRIGHT JOIN orders o ON u.id = o.user_id;'
            }
          ],
          mistakes: [
            {
              title: 'COUNT(*) вместо COUNT(o.id) при LEFT JOIN',
              text: 'У пользователя без заказов `COUNT(*)` вернёт `1`, так как строка пользователя присутствует, а поля заказа равны `NULL`. Чтобы получить честный `0`, считайте по ID правой таблицы: `COUNT(o.id)`.'
            },
            {
              title: 'Фильтрация агрегатных функций внутри WHERE',
              text: 'Запись `WHERE SUM(total_amount) > 1000` вызовет синтаксическую ошибку, потому что на этапе `WHERE` группировка ещё не выполнена. Переносите такие проверки в `HAVING`.'
            },
            {
              title: 'Условие по правой таблице в WHERE после LEFT JOIN',
              text: 'Условие `LEFT JOIN orders o ... WHERE o.total_amount > 500` отсеет всех пользователей без заказов (где поля `o.*` равны `NULL`), превратив `LEFT JOIN` в `INNER JOIN`. Переносите фильтр правой таблицы в `ON`.'
            }
          ],
          extras: [
            {
              title: 'Реальный порядок выполнения SQL-запроса',
              text: 'СУБД исполняет блоки в порядке: `FROM/JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. Поэтому в `WHERE` нельзя ссылаться на псевдоним столбца из `SELECT`, а в `ORDER BY` — можно.'
            },
            {
              title: 'Паттерн Anti-Join',
              text: 'Конструкция `LEFT JOIN ... WHERE o.id IS NULL` — один из самых быстрых и наглядных способов найти сущности без связей: клиентов без покупок или товары без продаж.'
            },
            {
              title: 'Сбор списка значений в ячейку через GROUP_CONCAT',
              text: 'Выражение `GROUP_CONCAT(o.id ORDER BY o.id SEPARATOR \', \')` позволяет вывести все ID заказов каждого клиента в одной строке отчёта.'
            }
          ]
        }
      },
      {
        id: 'db-4',
        categoryId: 'db',
        category: 'БД',
        num: '04',
        title: 'Урок 4 - Concat, Round, Between, работа с данными и датами',
        tags: ['MySQL', 'Dates', 'CASE'],
        vk: 'https://vkvideo.ru/video-114116191_456239030?list=ln-0KCdw4zfl6VxTdx509',
        yt: 'https://youtu.be/x69rjh2l3xU',
        notes: {
          dbContext: 'online_shop (таблицы users и orders)',
          theory: [
            {
              type: 'list',
              items: [
                '**Строковые функции:** `CONCAT(a, b, ...)` склеивает строки в одну (если хотя бы один аргумент равен `NULL`, весь результат станет `NULL` — страхуйтесь через `COALESCE`). Функции `LOWER()` и `UPPER()` приводят текст к нижнему и верхнему регистру.',
                '**Округление чисел:** `ROUND(число, N)` округляет до N знаков после запятой; `ROUND(число)` без второго параметра — до ближайшего целого.',
                '**Работа с датами и интервалами:** `NOW()` и `CURRENT_TIMESTAMP` возвращают текущую дату со временем, `CURDATE()` — только текущую дату. Функции `DATE_SUB(дата, INTERVAL 30 DAY)` и `DATE_ADD(...)` сдвигают дату назад или вперёд.',
                '**Диапазоны `BETWEEN a AND b`:** проверяет попадание значения в отрезок **включая обе границы** (`>= a AND <= b`). Для обратной проверки используется `NOT BETWEEN`.',
                '**Условная логика `CASE`:** поисковый вариант `CASE WHEN условие THEN ... ELSE ... END` подходит для диапазонов и составных условий; краткий вариант `CASE поле WHEN значение THEN ... ELSE ... END` — для точного сравнения одной колонки.',
                '**Вложенные запросы (подзапросы):** списочные с `IN` / `NOT IN` и `DISTINCT` (убирает дубликаты) фильтруют строки по списку ID из другой таблицы; скалярные возвращают ровно одно значение (например, среднее или максимум) для сравнения в `WHERE`.'
              ]
            }
          ],
          examples: [
            {
              title: 'Форматирование строк (CONCAT, UPPER, LOWER) и округление (ROUND)',
              lang: 'MySQL',
              code: 'SELECT\n    id,\n    CONCAT(full_name, \' (\', UPPER(role), \')\') AS user_label,\n    LOWER(email) AS normalized_email\nFROM users;\n\nSELECT\n    ROUND(AVG(total_amount), 2) AS avg_order_rounded,\n    ROUND(AVG(total_amount)) AS avg_order_int\nFROM orders;'
            },
            {
              title: 'Работа с датами (DATE_SUB) и диапазонами (BETWEEN)',
              lang: 'MySQL',
              code: 'SELECT id, user_id, total_amount, created_at\nFROM orders\nWHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY);\n\nSELECT id, full_name, age, balance\nFROM users\nWHERE age BETWEEN 20 AND 35;'
            },
            {
              title: 'Условная логика CASE (поисковый и краткий синтаксис)',
              lang: 'MySQL',
              code: 'SELECT\n    id,\n    full_name,\n    balance,\n    CASE\n        WHEN balance >= 8000 THEN \'VIP баланс\'\n        WHEN balance >= 1000 THEN \'Средний баланс\'\n        ELSE \'Низкий баланс\'\n    END AS balance_segment,\n    CASE role\n        WHEN \'админ\' THEN \'Полный доступ\'\n        WHEN \'менеджер\' THEN \'Работа с заказами\'\n        ELSE \'Базовый доступ\'\n    END AS access_level\nFROM users;'
            },
            {
              title: 'Вложенные запросы: списочный (IN + DISTINCT) и скалярный',
              lang: 'MySQL',
              code: 'SELECT id, full_name, email\nFROM users\nWHERE id IN (SELECT DISTINCT user_id FROM orders);\n\nSELECT id, user_id, total_amount\nFROM orders\nWHERE total_amount > (SELECT AVG(total_amount) FROM orders);'
            }
          ],
          mistakes: [
            {
              title: 'Потеря вечерних записей при BETWEEN по DATETIME',
              text: 'Строку `\'2026-11-15\'` MySQL трактует как `\'2026-11-15 00:00:00\'`, поэтому заказы днём и вечером 15-го числа не попадут в выборку. Используйте `DATE(created_at) BETWEEN ...` или полуоткрытый интервал `created_at >= \'2026-10-01\' AND created_at < \'2026-11-16\'`.'
            },
            {
              title: 'Неверный порядок веток в CASE',
              text: 'MySQL останавливается на первом совпавшем `WHEN`. Если написать `WHEN balance >= 1000` раньше `WHEN balance >= 8000`, все VIP-клиенты ошибочно попадут в «Средний баланс».'
            },
            {
              title: 'Ловушка NOT IN при наличии NULL',
              text: 'Если подзапрос внутри `NOT IN (...)` вернёт хотя бы один `NULL`, внешний запрос вернёт 0 строк. Всегда добавляйте `WHERE col IS NOT NULL` внутри подзапроса.'
            },
            {
              title: 'NULL внутри CONCAT обнуляет всю строку',
              text: 'Если в `CONCAT(first_name, \' \', middle_name)` отчество равно `NULL`, результатом станет `NULL`, а не имя без отчества.'
            }
          ],
          extras: [
            {
              title: 'Функция CONCAT_WS для безопасной склейки',
              text: '`CONCAT_WS(\' \', last_name, first_name, middle_name)` соединяет строки через заданный разделитель и автоматически пропускает `NULL`, не обнуляя весь результат.'
            },
            {
              title: 'Сохранение работы индексов при фильтрации дат',
              text: 'Вызов функции `DATE(created_at) BETWEEN ...` мешает MySQL использовать индекс по столбцу `created_at`. На больших таблицах быстрее писать `created_at >= \'2026-10-01 00:00:00\' AND created_at < \'2026-11-16 00:00:00\'`.'
            },
            {
              title: 'Всегда указывайте ветку ELSE в CASE',
              text: 'Если опустить `ELSE`, для всех строк, не подошедших ни под одно условие `WHEN`, MySQL вернёт `NULL`.'
            }
          ]
        }
      },
      {
        id: 'db-5',
        categoryId: 'db',
        category: 'БД',
        num: '05',
        title: 'Урок 5 - Временные таблицы, CTE (WITH) и ветвления IF / ELSE',
        tags: ['MySQL', 'CTE', 'IF/ELSE'],
        vk: 'https://vkvideo.ru/video-114116191_456239031?list=ln-rKoiF5jQrHN6BZBXE1',
        yt: 'https://youtu.be/NIEGKHxDQyI',
        notes: {
          dbContext: 'online_shop (таблицы users и orders)',
          theory: [
            {
              type: 'list',
              items: [
                '**Временные таблицы (`CREATE TEMPORARY TABLE`):** хранят промежуточный результат в рамках **текущей сессии**. Удаляются автоматически при закрытии подключения, видны только вашему соединению и не отображаются в дереве таблиц слева. Хорошая практика — предварять создание строкой `DROP TEMPORARY TABLE IF EXISTS`.',
                '**Общие табличные выражения — CTE (`WITH ... AS`, MySQL 8.0+):** именованный временный набор данных, живущий ровно на время выполнения **одного запроса**. Можно объявлять сразу несколько CTE подряд через запятую, и каждый следующий может ссылаться на предыдущий.'
              ]
            },
            {
              type: 'subheading',
              text: 'Что выбрать: CTE или временную таблицу?'
            },
            {
              type: 'table',
              headers: ['Критерий', 'CTE (WITH)', 'Временная таблица (TEMPORARY TABLE)'],
              rows: [
                ['Срок жизни', 'Один SQL-запрос', 'Вся сессия (до закрытия или `DROP`)'],
                ['Зачем нужна', 'Разбить сложный запрос на читаемые шаги и не дублировать подзапросы', 'Переиспользовать результат в нескольких запросах, обновлять его (`UPDATE`), вешать индексы'],
                ['Повторное обращение в 1 запросе', 'Да, сколько угодно раз', 'Ограничение MySQL: нельзя открыть дважды в одном запросе']
              ]
            },
            {
              type: 'subheading',
              text: 'Два вида ветвлений IF и DELIMITER'
            },
            {
              type: 'list',
              items: [
                '**Функция `IF(условие, истина, ложь)`:** компактная замена `CASE` для одного условия. Работает прямо в `SELECT` и внутри агрегатов, например `COUNT(IF(...))`.',
                '**Блок `IF ... THEN ... ELSEIF ... THEN ... ELSE ... END IF;`:** полноценная управляющая конструкция, которая работает **только** внутри хранимых процедур, функций и триггеров.',
                '**`DELIMITER //`:** временно меняет разделитель команд, чтобы MySQL не оборвал создание процедуры на внутренних `;`. В конце скрипта обязательно возвращаем `DELIMITER ;`.'
              ]
            }
          ],
          examples: [
            {
              title: 'Временная таблица для многошаговых расчётов',
              lang: 'MySQL',
              code: 'DROP TEMPORARY TABLE IF EXISTS temp_user_stats;\n\nCREATE TEMPORARY TABLE temp_user_stats AS\nSELECT\n    u.id AS user_id,\n    u.full_name,\n    COUNT(o.id) AS orders_count,\n    COALESCE(SUM(o.total_amount), 0) AS total_spent\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nGROUP BY u.id, u.full_name;\n\nSELECT * FROM temp_user_stats\nWHERE total_spent > 1000\nORDER BY total_spent DESC;'
            },
            {
              title: 'Цепочка CTE (пользователи с тратами выше среднего)',
              lang: 'MySQL',
              code: 'WITH user_totals AS (\n    SELECT user_id, SUM(total_amount) AS total_spent\n    FROM orders\n    GROUP BY user_id\n),\navg_stats AS (\n    SELECT AVG(total_spent) AS avg_spent\n    FROM user_totals\n)\nSELECT\n    u.full_name,\n    ut.total_spent,\n    ROUND(a.avg_spent, 2) AS average_all\nFROM users u\nJOIN user_totals ut ON u.id = ut.user_id\nCROSS JOIN avg_stats a\nWHERE ut.total_spent > a.avg_spent;'
            },
            {
              title: 'Функция IF() в SELECT и условный подсчёт',
              lang: 'MySQL',
              code: 'SELECT\n    COUNT(IF(is_active = 1, 1, NULL)) AS active_users,\n    COUNT(IF(is_active = 0, 1, NULL)) AS inactive_users\nFROM users;'
            },
            {
              title: 'Блок IF / ELSEIF / ELSE внутри хранимой процедуры',
              lang: 'MySQL',
              code: 'DELIMITER //\n\nDROP PROCEDURE IF EXISTS charge_user_balance //\n\nCREATE PROCEDURE charge_user_balance(\n    IN p_user_id INT,\n    IN p_amount DECIMAL(10, 2)\n)\nBEGIN\n    DECLARE v_current_bal DECIMAL(10, 2);\n\n    SELECT balance INTO v_current_bal\n    FROM users\n    WHERE id = p_user_id;\n\n    IF v_current_bal IS NULL THEN\n        SELECT \'Ошибка: пользователь не найден\' AS result_message;\n    ELSEIF v_current_bal >= p_amount THEN\n        UPDATE users\n        SET balance = balance - p_amount\n        WHERE id = p_user_id;\n        SELECT \'Успешно: средства списаны\' AS result_message;\n    ELSE\n        SELECT \'Ошибка: недостаточно средств на балансе\' AS result_message;\n    END IF;\nEND //\n\nDELIMITER ;\n\nCALL charge_user_balance(1, 100.00);'
            }
          ],
          mistakes: [
            {
              title: 'Попытка написать IF ... THEN ... END IF в обычном SELECT',
              text: 'Управляющий блок `IF / ELSE` допустим только внутри процедур, функций и триггеров. В обычном `SELECT` используйте функцию `IF(условие, a, b)` или `CASE`.'
            },
            {
              title: 'Повторный запуск CREATE TEMPORARY TABLE без DROP',
              text: 'В рамках той же сессии повторное создание таблицы с тем же именем выдаст ошибку `Table already exists`. Всегда ставьте перед ним `DROP TEMPORARY TABLE IF EXISTS`.'
            },
            {
              title: 'Ошибка «Can\'t reopen table» у временных таблиц',
              text: 'В MySQL нельзя обратиться к одной временной таблице дважды в рамках одного запроса (например, сравнить значения со средним по ней же). Для таких задач используйте CTE (`WITH`).'
            },
            {
              title: 'Совпадение имён параметров процедуры и столбцов таблицы',
              text: 'Если назвать входной параметр `id` вместо `p_user_id`, условие `WHERE id = id` станет всегда истинным и спишет деньги со счетов всех пользователей. Всегда добавляйте префиксы `p_` (параметр) и `v_` (локальная переменная).'
            }
          ],
          extras: [
            {
              title: 'Защита от гонки при списании средств',
              text: 'В реальных проектах процедуру `charge_user_balance` оборачивают в транзакцию (`START TRANSACTION ... COMMIT`) с блокировкой строки `SELECT balance INTO v_current_bal FROM users WHERE id = p_user_id FOR UPDATE;`, чтобы два одновременных запроса не увели баланс в минус.'
            },
            {
              title: 'Валидация суммы списания',
              text: 'В рабочем коде обязательно добавляйте проверку `IF p_amount <= 0`, иначе передача отрицательной суммы приведёт к накрутке баланса вместо списания.'
            }
          ]
        }
      },
      {
        id: 'db-6',
        categoryId: 'db',
        category: 'БД',
        num: '06',
        title: 'Урок 6 - Хранимые процедуры и триггеры',
        tags: ['MySQL', 'Procedures', 'Triggers'],
        vk: 'https://vkvideo.ru/video-114116191_456239032?list=ln-AzzZ7teRSpr52Ref6q',
        yt: 'https://youtu.be/xtuGAz6iA9o',
        notes: {
          dbContext: 'online_shop (таблицы users, orders и balance_logs)',
          theory: [
            {
              type: 'paragraph',
              text: '**Хранимая процедура (`CREATE PROCEDURE`)** — это сохранённый на сервере MySQL именованный набор SQL-команд, вызываемый одной командой `CALL`. Позволяет инкапсулировать повторяющуюся логику и сократить количество сетевых запросов к БД.'
            },
            {
              type: 'subheading',
              text: 'Типы параметров хранимых процедур'
            },
            {
              type: 'table',
              headers: ['Тип', 'Направление', 'Как используется'],
              rows: [
                ['`IN`', 'Внутрь процедуры (по умолчанию)', 'Передаём входное значение (например, ID пользователя)'],
                ['`OUT`', 'Наружу из процедуры', 'Процедура записывает результат в переданную сессионную переменную `@var`'],
                ['`INOUT`', 'Внутрь и наружу', 'Передаём переменную `@var`, процедура изменяет её значение и возвращает обновлённым']
              ]
            },
            {
              type: 'list',
              items: [
                '**Управление процедурами:** просмотр списка — `SHOW PROCEDURE STATUS WHERE Db = \'online_shop\';`, удаление — `DROP PROCEDURE IF EXISTS имя;`.',
                '**Триггеры (`CREATE TRIGGER`):** код, который запускается **автоматически** для каждой затронутой строки (`FOR EACH ROW`) при событии `INSERT`, `UPDATE` или `DELETE`.',
                '**Момент срабатывания:** `BEFORE` выполняется до записи в таблицу (валидация, отмена через `SIGNAL SQLSTATE \'45000\'`, нормализация полей); `AFTER` выполняется после изменения данных (аудит, логирование, обновление смежных таблиц).'
              ]
            },
            {
              type: 'subheading',
              text: 'Доступность псевдообъектов NEW и OLD в триггерах'
            },
            {
              type: 'table',
              headers: ['Событие', 'OLD (до изменения)', 'NEW (после изменения)'],
              rows: [
                ['`INSERT`', 'Нет', 'Да (вставляемая строка)'],
                ['`UPDATE`', 'Да (старая версия строки)', 'Да (новая версия строки)'],
                ['`DELETE`', 'Да (удаляемая строка)', 'Нет']
              ]
            },
            {
              type: 'list',
              items: [
                '**Управление триггерами:** `SHOW TRIGGERS;` и `DROP TRIGGER IF EXISTS имя;`.',
                '**Правило архитектуры:** не перегружайте таблицы множеством сложных триггеров — они скрыты от кода приложения и сильно усложняют отладку. Применяйте их точечно для аудита и базовых инвариантов.'
              ]
            }
          ],
          examples: [
            {
              title: 'Хранимая процедура с IN и OUT параметрами',
              lang: 'MySQL',
              code: 'DELIMITER //\n\nDROP PROCEDURE IF EXISTS get_user_order_stats //\n\nCREATE PROCEDURE get_user_order_stats(\n    IN p_user_id INT,\n    OUT p_orders_count INT,\n    OUT p_total_spent DECIMAL(10, 2)\n)\nBEGIN\n    SELECT\n        COUNT(id),\n        COALESCE(SUM(total_amount), 0)\n    INTO p_orders_count, p_total_spent\n    FROM orders\n    WHERE user_id = p_user_id;\nEND //\n\nDELIMITER ;\n\nCALL get_user_order_stats(1, @orders_cnt, @spent_sum);\nSELECT @orders_cnt AS orders_count, @spent_sum AS total_spent;'
            },
            {
              title: 'Триггер BEFORE INSERT (нормализация email и запрет отрицательного баланса)',
              lang: 'MySQL',
              code: 'DELIMITER //\n\nDROP TRIGGER IF EXISTS trg_users_before_insert //\n\nCREATE TRIGGER trg_users_before_insert\nBEFORE INSERT ON users\nFOR EACH ROW\nBEGIN\n    SET NEW.email = LOWER(NEW.email);\n\n    IF NEW.balance < 0 THEN\n        SIGNAL SQLSTATE \'45000\'\n        SET MESSAGE_TEXT = \'Ошибка: баланс не может быть отрицательным\';\n    END IF;\nEND //\n\nDELIMITER ;'
            },
            {
              title: 'Таблица аудита и триггер AFTER UPDATE (логирование смены баланса)',
              lang: 'MySQL',
              code: 'CREATE TABLE IF NOT EXISTS balance_logs (\n    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,\n    user_id INT UNSIGNED NOT NULL,\n    old_balance DECIMAL(10, 2) NOT NULL,\n    new_balance DECIMAL(10, 2) NOT NULL,\n    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP\n);\n\nDELIMITER //\n\nDROP TRIGGER IF EXISTS trg_users_after_update //\n\nCREATE TRIGGER trg_users_after_update\nAFTER UPDATE ON users\nFOR EACH ROW\nBEGIN\n    IF OLD.balance <> NEW.balance THEN\n        INSERT INTO balance_logs (user_id, old_balance, new_balance)\n        VALUES (NEW.id, OLD.balance, NEW.balance);\n    END IF;\nEND //\n\nDELIMITER ;'
            },
            {
              title: 'Дополнение — пример параметра INOUT (применение скидки к цене)',
              lang: 'MySQL',
              code: 'DELIMITER //\n\nDROP PROCEDURE IF EXISTS apply_discount //\n\nCREATE PROCEDURE apply_discount(\n    INOUT p_price DECIMAL(10, 2),\n    IN p_percent INT\n)\nBEGIN\n    SET p_price = ROUND(p_price * (100 - p_percent) / 100, 2);\nEND //\n\nDELIMITER ;\n\nSET @price = 2500.00;\nCALL apply_discount(@price, 15);\nSELECT @price AS discounted_price;'
            }
          ],
          mistakes: [
            {
              title: 'Попытка изменить NEW.поле в AFTER-триггере',
              text: 'Модифицировать вставляемые или обновляемые значения через `SET NEW.поле = ...` можно только в `BEFORE`-триггере. В `AFTER` строка уже записана в таблицу, и MySQL вернёт ошибку.'
            },
            {
              title: 'Чтение NEW.id в BEFORE INSERT при AUTO_INCREMENT',
              text: 'До фактической вставки строки автоинкремент ещё не присвоен (в `NEW.id` находится `0`). Если нужен реальный `id` для записи в таблицу аудита — используйте `AFTER INSERT`.'
            },
            {
              title: 'Забытый возврат DELIMITER ;',
              text: 'Если после создания процедуры или триггера не вернуть разделитель обратно командой `DELIMITER ;`, обычные запросы с точкой с запятой перестанут выполняться в текущей вкладке.'
            },
            {
              title: 'Сравнение OLD.col <> NEW.col для nullable-полей',
              text: 'Если одно из значений равно `NULL`, оператор `<>` вернёт `NULL` (ложь), и условие внутри `IF` не сработает, пропустив реальное изменение.'
            }
          ],
          extras: [
            {
              title: 'NULL-безопасное сравнение в триггерах',
              text: 'Для столбцов, допускающих `NULL`, проверяйте изменение значения через оператор `<=>`: `IF NOT (OLD.phone <=> NEW.phone) THEN ...`.'
            },
            {
              title: 'Запрет на изменение той же таблицы из триггера',
              text: 'Внутри триггера на таблице `users` нельзя выполнить `UPDATE users` — MySQL заблокирует такой запрос, защищая сервер от бесконечной рекурсии.'
            },
            {
              title: 'Передача переменной в INOUT-параметр',
              text: 'При вызове процедуры с `INOUT` (как в примере `apply_discount`) нельзя передать литерал вроде `2500.00` напрямую — необходимо предварительно записать значение в сессионную переменную `@price`.'
            }
          ]
        }
      },
      {
        id: 'db-7',
        categoryId: 'db',
        category: 'БД',
        num: '07',
        title: 'Урок 7 - Операторы LIKE, IS NULL, IN, объединение UNION и транзакции',
        tags: ['MySQL', 'UNION', 'Transactions'],
        vk: 'https://vkvideo.ru/video-114116191_456239033?list=ln-hwJCKg31c5OfOpKiWi',
        yt: 'https://youtu.be/GV7py7KqKJs',
        notes: {
          dbContext: 'online_shop (таблицы users и orders)',
          theory: [
            {
              type: 'subheading',
              text: 'Операторы фильтрации: LIKE, IS NULL и IN'
            },
            {
              type: 'list',
              items: [
                '**Поиск по шаблону (`LIKE` / `NOT LIKE`):** ищет совпадения в текстовых полях по двум спецсимволам — `%` заменяет любое количество любых символов (от 0 и больше), а `_` заменяет ровно один любой символ. Например, `\'%@mail.ru\'` ищет строки, оканчивающиеся на `@mail.ru`, а `\'Иван%\'` — начинающиеся на `Иван`.',
                '**Проверка на пустоту (`IS NULL` / `IS NOT NULL`):** `NULL` — это не пустая строка и не ноль, а отсутствие значения. Сравнивать с ним через `=` или `<>` бессмысленно — результат всегда будет пустым. Для проверки незаполненных полей и записей без связей после `LEFT JOIN` используют только `IS NULL` и `IS NOT NULL`.',
                '**Проверка по списку (`IN` / `NOT IN`):** компактная и читаемая альтернатива длинной цепочке условий `OR` (например, `WHERE role IN (\'админ\', \'менеджер\')`). Оператор `NOT IN` исключает перечисленные значения из выборки.'
              ]
            },
            {
              type: 'subheading',
              text: 'Объединение результатов: UNION и UNION ALL'
            },
            {
              type: 'paragraph',
              text: 'В отличие от `JOIN`, который склеивает таблицы **горизонтально** (добавляет столбцы справа), `UNION` склеивает результаты нескольких `SELECT` **вертикально** (добавляет строки снизу). У всех объединяемых запросов должно быть одинаковое количество столбцов и совместимые типы данных на одних и тех же позициях.'
            },
            {
              type: 'table',
              headers: ['Оператор', 'Обработка дубликатов', 'Скорость и когда использовать'],
              rows: [
                ['`UNION`', 'Удаляет одинаковые строки', 'Работает чуть медленнее из-за сортировки и проверки уникальности. Используйте, когда выборки могут пересекаться.'],
                ['`UNION ALL`', 'Склеивает все строки подряд', 'Работает быстрее, без лишних затрат на дедупликацию. Всегда выбирайте его, если дубликатов заведомо быть не может.']
              ]
            },
            {
              type: 'list',
              items: [
                '**Имена столбцов и сортировка:** названия итоговых столбцов всегда берутся из первого `SELECT`. Общие `ORDER BY` и `LIMIT` пишутся в самом конце после последнего запроса и применяются ко всему объединённому результату.'
              ]
            },
            {
              type: 'subheading',
              text: 'Транзакции: START TRANSACTION, COMMIT и ROLLBACK'
            },
            {
              type: 'paragraph',
              text: '**Транзакция** объединяет несколько связанных запросов (например, списание баланса и создание заказа) по принципу **«всё или ничего» (атомарность)**: либо успешно выполняются все шаги, либо при любой ошибке база полностью откатывает изменения назад.'
            },
            {
              type: 'table',
              headers: ['Команда', 'Что делает'],
              rows: [
                ['`START TRANSACTION;`', 'Открывает транзакцию вручную; изменения временно видны только текущей сессии.'],
                ['`COMMIT;`', 'Фиксирует все изменения навсегда и делает их видимыми для остальных подключений.'],
                ['`ROLLBACK;`', 'Отменяет всё, что было выполнено с момента `START TRANSACTION`, возвращая данные в исходное состояние.']
              ]
            },
            {
              type: 'list',
              items: [
                '**Режим `AUTOCOMMIT` и движок `InnoDB`:** по умолчанию в MySQL каждый одиночный запрос сразу сохраняется как отдельная мини-транзакция. Полноценные транзакции поддерживаются в таблицах с движком `InnoDB` (он используется в современных версиях MySQL по умолчанию).'
              ]
            }
          ],
          examples: [
            {
              title: 'Фильтрация: LIKE, IS NULL (Anti-Join) и IN',
              lang: 'MySQL',
              code: 'USE online_shop;\n\n-- 1. Поиск по шаблону (почта на mail.ru и имя на «Иван»)\nSELECT id, full_name, email\nFROM users\nWHERE email LIKE \'%@mail.ru\'\n  AND full_name LIKE \'Иван%\';\n\n-- 2. Пользователи без единого заказа через LEFT JOIN + IS NULL\nSELECT u.id, u.full_name, u.email\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nWHERE o.id IS NULL;\n\n-- 3. Фильтрация по списку значений через IN\nSELECT id, full_name, role\nFROM users\nWHERE role IN (\'админ\', \'менеджер\');'
            },
            {
              title: 'Единая лента событий магазина через UNION ALL',
              lang: 'MySQL',
              code: 'SELECT\n    \'Регистрация\' AS event_type,\n    id AS entity_id,\n    full_name AS details,\n    created_at AS event_date\nFROM users\nUNION ALL\nSELECT\n    \'Новый заказ\' AS event_type,\n    id AS entity_id,\n    CONCAT(\'Сумма: \', total_amount) AS details,\n    created_at AS event_date\nFROM orders\nORDER BY event_date DESC\nLIMIT 15;'
            },
            {
              title: 'Транзакция — сценарий 1: успешное оформление заказа (COMMIT)',
              lang: 'MySQL',
              code: '-- Проверяем баланс до операции\nSELECT id, full_name, balance FROM users WHERE id = 1;\n\nSTART TRANSACTION;\n\nUPDATE users\nSET balance = balance - 300.00\nWHERE id = 1;\n\nINSERT INTO orders (user_id, total_amount)\nVALUES (1, 300.00);\n\n-- Всё прошло без ошибок, фиксируем изменения\nCOMMIT;\n\n-- Проверяем результат\nSELECT id, full_name, balance FROM users WHERE id = 1;\nSELECT * FROM orders WHERE user_id = 1 ORDER BY id DESC LIMIT 3;'
            },
            {
              title: 'Транзакция — сценарий 2: откат изменений при ошибке (ROLLBACK)',
              lang: 'MySQL',
              code: 'START TRANSACTION;\n\nUPDATE users\nSET balance = balance - 500.00\nWHERE id = 1;\n\n-- Внутри текущей сессии виден уменьшенный баланс,\n-- но для других подключений он ещё не изменился\nSELECT id, full_name, balance FROM users WHERE id = 1;\n\n-- Отменяем операцию\nROLLBACK;\n\n-- Баланс вернулся к исходному значению\nSELECT id, full_name, balance FROM users WHERE id = 1;'
            }
          ],
          mistakes: [
            {
              title: 'Сравнение с NULL через = или <>',
              text: 'Условие `WHERE age = NULL` или `WHERE o.id <> NULL` всегда возвращает пустой результат. Для проверки на отсутствие значения используйте строго `IS NULL` или `IS NOT NULL`.'
            },
            {
              title: 'Разное число столбцов в запросах для UNION',
              text: 'Если в первом `SELECT` указано 4 столбца, а во втором 3, MySQL вернёт ошибку `The used SELECT statements have a different number of columns`. Количество и порядок колонок должны совпадать.'
            },
            {
              title: 'Использование UNION вместо UNION ALL без нужды',
              text: 'Обычный `UNION` тратит ресурсы на сортировку и удаление дубликатов. Когда строки из разных таблиц заведомо различны (как в ленте событий с разными `event_type`), всегда пишите `UNION ALL`.'
            },
            {
              title: 'Незакрытая транзакция в сессии',
              text: 'Если открыть `START TRANSACTION` и забыть выполнить `COMMIT` или `ROLLBACK`, затронутые строки останутся заблокированными для других запросов до завершения соединения.'
            }
          ],
          extras: [
            {
              title: 'Поиск буквальных символов % и _ в LIKE',
              text: 'Если в тексте нужно найти сам знак процента или нижнее подчёркивание (например, `10%`), экранируйте спецсимвол обратным слэшем: `WHERE details LIKE \'%10\\%%\'`.'
            },
            {
              title: 'Как ведущий % в LIKE влияет на производительность',
              text: 'Шаблон `LIKE \'Иван%\'` может использовать индекс по столбцу, а шаблон с `%` в начале (`LIKE \'%@mail.ru\'`) вынуждает MySQL просматривать всю таблицу целиком — учитывайте это на больших объёмах данных.'
            },
            {
              title: 'Неявный COMMIT при DDL-командах',
              text: 'Команды изменения структуры (`CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`, `TRUNCATE`) в MySQL автоматически завершают активную транзакцию неявным `COMMIT` — откатить их через `ROLLBACK` не получится.'
            }
          ]
        }
      },
      {
        id: 'd24-1',
        categoryId: 'demo2024',
        category: 'Демка 2024',
        num: '01',
        title: 'Урок 1 - Импортирование данных в бд и подключение entity framework',
        tags: ['EF Core', 'WPF', 'SQL'],
        vk: 'https://vkvideo.ru/video-114116191_456239018?list=ln-x2fZD60Dl7guktC9QK',
        yt: 'https://youtu.be/8orWiTpKhS8',
        summary: [
          'Подготовка и импорт исходных таблиц задания в SQL Server.',
          'Проверка первичных и внешних ключей перед генерацией модели.',
          'Подключение Entity Framework к проекту WPF и настройка контекста данных.',
          'Тестовый запрос из C# для проверки связи с базой.'
        ],
        codeLang: 'C#',
        code: 'public partial class DemoEntities : DbContext\n{\n    private static DemoEntities _context;\n\n    public static DemoEntities GetContext()\n    {\n        if (_context == null)\n            _context = new DemoEntities();\n        return _context;\n    }\n}'
      },
      {
        id: 'd24-2',
        categoryId: 'demo2024',
        category: 'Демка 2024',
        num: '02',
        title: 'Урок 2 - Окно авторизации и регистрации',
        tags: ['WPF', 'Auth', 'C#'],
        vk: 'https://vkvideo.ru/video-114116191_456239019?list=ln-2dbT3vXUTLBrB4TYiv',
        yt: 'https://youtu.be/iCn8pqHA4nw',
        summary: [
          'Вёрстка окна входа и регистрации на XAML с PasswordBox.',
          'Проверка логина и пароля через контекст Entity Framework.',
          'Валидация пустых полей и проверка уникальности логина при регистрации.',
          'Переход на главное окно с передачей данных авторизованного пользователя.'
        ],
        codeLang: 'C#',
        code: 'var user = DemoEntities.GetContext().Users\n    .FirstOrDefault(u => u.Login == LoginBox.Text.Trim()\n                      && u.Password == PassBox.Password);\n\nif (user == null)\n{\n    MessageBox.Show("Неверный логин или пароль");\n    return;\n}\n\nnew MainWindow(user).Show();\nClose();'
      },
      {
        id: 'd24-3',
        categoryId: 'demo2024',
        category: 'Демка 2024',
        num: '03',
        title: 'Урок 3 - Просмотр товаров и гостевой режим',
        tags: ['WPF', 'XAML', 'UI'],
        vk: 'https://vkvideo.ru/video-114116191_456239020?list=ln-d2ZT2eYJtBctxwPBFl',
        yt: 'https://youtu.be/s86QSmiGZjw',
        summary: [
          'Отображение каталога товаров в ListView с кастомным шаблоном карточки (DataTemplate).',
          'Вывод заглушки, если у товара отсутствует фотография.',
          'Реализация гостевого входа без авторизации с ограниченными правами.',
          'Отображение ФИО текущего пользователя или статуса «Гость» в шапке.'
        ],
        codeLang: 'XAML',
        code: '<ListView x:Name="ProductsList" HorizontalContentAlignment="Stretch">\n    <ListView.ItemTemplate>\n        <DataTemplate>\n            <Border BorderBrush="#D0D7D2" BorderThickness="1" Padding="12" Margin="0,0,0,8">\n                <StackPanel>\n                    <TextBlock Text="{Binding Title}" FontWeight="Bold" FontSize="15" />\n                    <TextBlock Text="{Binding Price, StringFormat={}{0:N2} руб.}" />\n                </StackPanel>\n            </Border>\n        </DataTemplate>\n    </ListView.ItemTemplate>\n</ListView>'
      },
      {
        id: 'd24-4',
        categoryId: 'demo2024',
        category: 'Демка 2024',
        num: '04',
        title: 'Урок 4 - Создание CAPTCHA и реализация поиска по товарам',
        tags: ['CAPTCHA', 'WPF', 'Search'],
        vk: 'https://vkvideo.ru/video-114116191_456239021?list=ln-BLk0XEhmZxp2NymGaL',
        yt: 'https://youtu.be/xpqdIcFcWWs',
        summary: [
          'Генерация графической CAPTCHA с шумом и случайными символами после неудачного входа.',
          'Таймер блокировки кнопки входа при неверном вводе CAPTCHA.',
          'Живой поиск по названию и описанию товара без учёта регистра.',
          'Комбинирование поиска, фильтрации по производителю и сортировки по цене.'
        ],
        codeLang: 'C#',
        code: 'private void UpdateProducts()\n{\n    var query = DemoEntities.GetContext().Products.ToList();\n    string search = SearchBox.Text.Trim().ToLower();\n\n    if (!string.IsNullOrEmpty(search))\n        query = query.Where(p => p.Title.ToLower().Contains(search)).ToList();\n\n    ProductsList.ItemsSource = query;\n}'
      },
      {
        id: 'd24-5',
        categoryId: 'demo2024',
        category: 'Демка 2024',
        num: '05',
        title: 'Урок 5 - Окно менеджера и администратора, реализация добавления, удаления и изменения товаров',
        tags: ['WPF', 'CRUD', 'Roles'],
        vk: 'https://vkvideo.ru/video-114116191_456239022?list=ln-Aik93PkU2H6eiDfdlk',
        yt: 'https://youtu.be/pdmqGGTUEN4',
        summary: [
          'Разграничение интерфейса и прав доступа по ролям: Администратор, Менеджер, Клиент.',
          'Форма добавления и редактирования товара с проверкой заполнения полей.',
          'Удаление товара с проверкой наличия связанных заказов.',
          'Обновление списка товаров сразу после сохранения изменений в базе.'
        ],
        codeLang: 'C#',
        code: 'if (_currentProduct.ProductID == 0)\n    DemoEntities.GetContext().Products.Add(_currentProduct);\n\ntry\n{\n    DemoEntities.GetContext().SaveChanges();\n    MessageBox.Show("Данные успешно сохранены");\n    DialogResult = true;\n}\ncatch (Exception ex)\n{\n    MessageBox.Show(ex.Message);\n}'
      },
      {
        id: 'd26-0',
        categoryId: 'demo2026',
        category: 'Демка 2026',
        num: '00',
        title: 'Урок 0 - Установка и настройка SSMS и SQL Server',
        tags: ['SSMS', 'SQL', 'Setup'],
        vk: 'https://vkvideo.ru/video-114116191_456239023?list=ln-7xM6ihQfHZNPzsaSzX',
        yt: 'https://youtu.be/56YWuKqDTRA',
        summary: [
          'Установка SQL Server Express / Developer и SQL Server Management Studio.',
          'Настройка режима аутентификации и проверка работы службы SQL Server.',
          'Первое подключение к локальному экземпляру с параметром Trust server certificate.',
          'Решение частых проблем при запуске SSMS на чистой системе.'
        ],
        codeLang: 'T-SQL',
        code: 'SELECT\n    @@SERVERNAME AS ServerName,\n    @@VERSION AS SqlVersion,\n    DB_NAME() AS CurrentDatabase;'
      },
      {
        id: 'd26-1',
        categoryId: 'demo2026',
        category: 'Демка 2026',
        num: '01',
        title: 'Урок 1 - Быстрый импорт JSON файла в БД',
        tags: ['JSON', 'SQL', 'Import'],
        vk: 'https://vkvideo.ru/video-114116191_456239024?list=ln-QEcDRBYZF3lJPmiZIs',
        yt: 'https://youtu.be/4gLs__OyyYA',
        summary: [
          'Чтение JSON-файла с диска с помощью OPENROWSET(BULK ..., SINGLE_CLOB).',
          'Разбор массива объектов через OPENJSON и секцию WITH.',
          'Корректная обработка кодировки UTF-8 и кириллических полей.',
          'Вставка разобранных данных в целевую таблицу SQL Server.'
        ],
        codeLang: 'T-SQL',
        code: 'DECLARE @json NVARCHAR(MAX);\nSELECT @json = BulkColumn\nFROM OPENROWSET(BULK \'C:\\Data\\products.json\', SINGLE_CLOB) AS j;\n\nINSERT INTO Products (Article, Title, Price)\nSELECT Article, Title, Price\nFROM OPENJSON(@json)\nWITH (\n    Article NVARCHAR(50) \'$.article\',\n    Title NVARCHAR(200) \'$.title\',\n    Price DECIMAL(10, 2) \'$.price\'\n);'
      },
      {
        id: 'd26-2',
        categoryId: 'demo2026',
        category: 'Демка 2026',
        num: '02',
        title: 'Урок 2 - Импорт данных в SQL и EntityFramework',
        tags: ['EF Core', 'SQL', 'Import'],
        vk: 'https://vkvideo.ru/video-114116191_456239025?list=ln-OvEv4V9yAxALx5dIg3',
        yt: 'https://youtu.be/49Dh0588img',
        summary: [
          'Импорт связанных справочников и основных таблиц в SQL Server.',
          'Построение диаграммы БД и контроль ссылочной целостности.',
          'Подключение Entity Framework к подготовленной базе данных.',
          'Проверка загрузки связанных сущностей через Include.'
        ],
        codeLang: 'C#',
        code: 'using (var db = new AppDbContext())\n{\n    var items = db.Products\n        .Include(p => p.Category)\n        .OrderBy(p => p.Title)\n        .ToList();\n}'
      },
      {
        id: 'd26-3',
        categoryId: 'demo2026',
        category: 'Демка 2026',
        num: '03',
        title: 'Урок 3 - Создание окна входа и проверка пользователей',
        tags: ['WPF', 'Auth', 'Roles'],
        vk: 'https://vkvideo.ru/video-114116191_456239026?list=ln-6CZbbefDEtKWXL35ce',
        yt: 'https://youtu.be/Ii6EnBHxb0o',
        summary: [
          'Проектирование аккуратного окна авторизации на WPF.',
          'Поиск пользователя в БД с подгрузкой его роли.',
          'Обработка ошибок ввода и информативные сообщения пользователю.',
          'Маршрутизация пользователя в нужный интерфейс в зависимости от роли.'
        ],
        codeLang: 'C#',
        code: 'var account = db.Users\n    .Include(u => u.Role)\n    .FirstOrDefault(u => u.Login == login && u.Password == password);\n\nif (account != null)\n{\n    CurrentSession.User = account;\n    new CatalogWindow().Show();\n    Close();\n}'
      }
    ];
