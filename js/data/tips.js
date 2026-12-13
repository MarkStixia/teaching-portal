window.PORTAL = window.PORTAL || {};

window.PORTAL.TIPS = [
      {
        id: 'tip-connect',
        tag: 'SQL Server',
        question: 'Ошибка подключения к SQL Server / Trusted Connection или ошибка SSL-сертификата',
        answer: 'Проверьте имя локального сервера (.\\SQLEXPRESS, localhost или (localdb)\\MSSQLLocalDB) и убедитесь, что служба SQL Server запущена в services.msc. В SSMS отметьте галочку Trust server certificate, а в строке подключения C# обязательно добавьте TrustServerCertificate=True.',
        code: 'Server=.\\SQLEXPRESS;Database=DemoDB;Trusted_Connection=True;TrustServerCertificate=True;'
      },
      {
        id: 'tip-fk-delete',
        tag: 'FOREIGN KEY',
        question: 'СУБД не даёт удалить запись из таблицы из-за конфликта FOREIGN KEY',
        answer: 'Это нормальное поведение ссылочной целостности (ON DELETE RESTRICT): на удаляемую строку ссылается запись в дочерней таблице (например, заказ ссылается на пользователя или товар). Сначала проверьте наличие связей в коде и покажите понятное сообщение, либо удаляйте дочерние записи перед родительской.',
        code: 'if (db.OrderItems.Any(o => o.ProductID == product.ProductID))\n{\n    MessageBox.Show("Нельзя удалить товар, который есть в заказах.");\n    return;\n}'
      },
      {
        id: 'tip-fk-3780',
        tag: 'MySQL',
        question: 'Ошибка Error 3780 при создании FOREIGN KEY в MySQL',
        answer: 'В MySQL типы данных первичного и внешнего ключей должны совпадать полностью, включая модификатор UNSIGNED. Если users.id объявлен как INT UNSIGNED, то orders.user_id тоже обязан быть INT UNSIGNED.',
        code: 'user_id INT UNSIGNED NOT NULL,\nCONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)'
      },
      {
        id: 'tip-nvarchar',
        tag: 'Кодировка',
        question: 'Вместо русских букв в базе сохраняются знаки вопроса «????»',
        answer: 'В MySQL создавайте базу с CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci. В MS SQL Server используйте типы NVARCHAR / NCHAR вместо VARCHAR / CHAR и ставьте префикс N перед кириллическими строками.',
        code: 'CREATE DATABASE online_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;'
      },
      {
        id: 'tip-ef-update',
        tag: 'Entity Framework',
        question: 'После изменения таблицы в SSMS модель Entity Framework не видит новые столбцы',
        answer: 'В EF6 (Database First) откройте диаграмму .edmx, нажмите правой кнопкой по пустому месту -> Update Model from Database -> вкладка Refresh и пересоберите проект. В EF Core повторно запустите Scaffold-DbContext с ключом -Force.',
        code: null
      },
      {
        id: 'tip-wpf-refresh',
        tag: 'WPF',
        question: 'После добавления или удаления товара ListView / DataGrid не обновляется',
        answer: 'Обычный List<T> не уведомляет интерфейс об изменениях. После вызова SaveChanges() повторно присвойте ItemsSource обновлённый список из контекста (или используйте ObservableCollection<T>).',
        code: 'ProductsList.ItemsSource = null;\nProductsList.ItemsSource = DemoEntities.GetContext().Products.ToList();'
      },
      {
        id: 'tip-paths',
        tag: 'WPF · Картинки',
        question: 'Изображения товаров или заглушка не отображаются на другом компьютере',
        answer: 'Не храните в БД абсолютные пути вроде C:\\Users\\... Используйте относительные пути внутри папки проекта (например, /Resources/picture.png) и установите у файлов изображений в Visual Studio свойство Build Action = Resource или Copy to Output Directory = Copy if newer.',
        code: 'public string FullImagePath => string.IsNullOrEmpty(Image)\n    ? "/Resources/placeholder.png"\n    : $"/Resources/{Image}";'
      }
    ];
