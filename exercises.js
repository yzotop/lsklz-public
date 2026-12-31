const exercises = [
  {
    "title": "Python · считаем заказы",
    "body": "На входе список пар (статус, сумма). Верни количество оплаченных заказов. Статус оплаты — paid. Нажми «Запустить», чтобы проверить код.",
    "hint": "Сколько заказов добавляет одна подходящая строка?",
    "code": "def count_paid(rows):\n    total = 0\n    for status, amount in rows:\n        if status == \"paid\":\n            total += amount\n    return total\n",
    "cases": [
      [
        "count_paid([('paid',120),('paid',50),('cancelled',70)])",
        2
      ],
      [
        "count_paid([])",
        0
      ],
      [
        "count_paid([('paid',0)])",
        1
      ]
    ],
    "lesson": "В каждой итерации цикла пара распаковывается в status и amount. Попробуй пройти цикл на бумаге. Какая величина попадает в total на каждом шаге?",
    "explain": "Почему оплаченная покупка на ноль тоже считается?",
    "solution": "def count_paid(rows):\n    total = 0\n    for status, amount in rows:\n        if status == 'paid':\n            total += 1\n    return total"
  },
  {
    "title": "Python · выручка без отмен",
    "body": "В rows лежат пары (статус, сумма). Верни сумму только оплаченных заказов. Возвраты не вычитай, пустому списку соответствует 0.",
    "hint": "Внутри цикла проверь status. Складывай amount только для paid.",
    "code": "def revenue(rows):\n    total = 0\n    for status, amount in rows:\n        # Какие строки войдут в сумму?\n        pass\n    return total",
    "cases": [
      [
        "revenue([('paid',120),('cancelled',40),('paid',50)])",
        170
      ],
      [
        "revenue([('refund',12)])",
        0
      ],
      [
        "revenue([])",
        0
      ],
      [
        "revenue([('paid',4.5)])",
        4.5
      ]
    ],
    "lesson": "Фильтр и накопитель решают две разные задачи. if решает, какая строка подходит. Оператор += меняет накопленное значение.",
    "explain": "Почему нельзя считать каждый положительный amount продажей?",
    "solution": "def revenue(rows):\n    total = 0\n    for status, amount in rows:\n        if status == 'paid':\n            total += amount\n    return total"
  },
  {
    "title": "Python · функция AOV",
    "body": "Напиши aov(rows). В каждой паре статус и сумма одного заказа. Учитывай только paid. Верни среднее без округления, при отсутствии подходящих строк верни None.",
    "hint": "Сумму и количество накапливай в одном if. Проверь знаменатель до деления.",
    "code": "def aov(rows):\n    revenue = 0\n    orders = 0\n    # Твой код\n    return None\n",
    "cases": [
      [
        "aov([('paid',120),('paid',50),('cancelled',70)])",
        85
      ],
      [
        "aov([])",
        "None"
      ],
      [
        "aov([('paid',0)])",
        0
      ],
      [
        "aov([('paid',1),('paid',2)])",
        1.5
      ]
    ],
    "lesson": "В чек входят выручка и число завершённых заказов. Сначала найди обе величины. Пустую выборку отличай от оплаченного заказа с нулевой суммой.",
    "explain": "Когда AOV может быть равен нулю, а когда он неизвестен?",
    "solution": "def aov(rows):\n    revenue = orders = 0\n    for status, amount in rows:\n        if status == 'paid':\n            revenue += amount\n            orders += 1\n    return revenue / orders if orders else None"
  },
  {
    "title": "SQL · где теряется заказ",
    "body": "Верни одну строку с двумя полями. Сначала число оплаченных позиций, затем число уникальных оплаченных заказов.",
    "hint": "К одному из счётчиков добавь DISTINCT order_id.",
    "code": "SELECT COUNT(*), COUNT(*)\nFROM items\nWHERE status = 'paid';",
    "tables": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');",
    "expected": [
      [
        3,
        2
      ]
    ],
    "lesson": "Одна строка items представляет позицию в корзине. Сколько раз встретится id заказа из двух товаров?",
    "explain": "Почему количество строк больше числа оплаченных заказов?",
    "solution": "SELECT COUNT(*), COUNT(DISTINCT order_id) FROM items WHERE status='paid';",
    "altResult": [
      [
        4,
        3
      ]
    ],
    "alt": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');INSERT INTO items VALUES (13,3,'paid');"
  },
  {
    "title": "SQL · сверка по заказам",
    "body": "Покажи оплаченные заказы по убыванию их сумм. Выведи order_id и сумму позиций.",
    "hint": "После WHERE используй GROUP BY, затем ORDER BY.",
    "code": "SELECT * FROM items;",
    "tables": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');",
    "expected": [
      [
        10,
        150
      ],
      [
        11,
        51
      ]
    ],
    "lesson": "GROUP BY собирает строки одного заказа вместе, после чего SUM складывает их стоимость.",
    "explain": "На каком этапе отсеялись отменённые позиции?",
    "solution": "SELECT order_id,SUM(amount) FROM items WHERE status='paid' GROUP BY order_id ORDER BY 2 DESC;",
    "altResult": [
      [
        10,
        150
      ],
      [
        11,
        51
      ],
      [
        13,
        3
      ]
    ],
    "alt": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');INSERT INTO items VALUES (13,3,'paid');"
  },
  {
    "title": "SQL · средний чек",
    "body": "Верни одной строкой выручку, число заказов и средний чек для paid. Сохрани дробную часть.",
    "hint": "В SQLite для дробного деления умножь числитель на 1.0.",
    "code": "SELECT *\nFROM items;",
    "tables": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');",
    "expected": [
      [
        201,
        2,
        100.5
      ]
    ],
    "lesson": "Нужно суммировать позиции, а делить на число заказов. При делении двух целых SQLite отбрасывает дробную часть.",
    "explain": "Как объяснить разницу между средним чеком и средней ценой позиции?",
    "solution": "SELECT SUM(amount), COUNT(DISTINCT order_id),\n SUM(amount)*1.0 / COUNT(DISTINCT order_id) FROM items WHERE status='paid';",
    "altResult": [
      [
        204,
        3,
        68
      ]
    ],
    "alt": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');INSERT INTO items VALUES (13,3,'paid');"
  },
  {
    "title": "Python · повторная доставка",
    "body": "Сервис получил события оплаты (id, сумма). Повторные события для одного id идентичны. Верни общую выручку без дублей.",
    "hint": "Сохраняй идентификатор в seen после первой встречи.",
    "code": "def unique_sales(events):\n    seen = set()\n    total = 0\n    for key, amount in events:\n        total += amount\n    return total",
    "cases": [
      [
        "unique_sales([(7,50),(7,50),(8,50)])",
        100
      ],
      [
        "unique_sales([])",
        0
      ],
      [
        "unique_sales([(1,20),(2,40),(1,20)])",
        60
      ]
    ],
    "lesson": "Множество хранит уникальные значения. Проверка key in seen отвечает, видели ли мы этот ключ раньше. Два заказа с одной суммой остаются разными заказами.",
    "explain": "Как изменится алгоритм, если повторное сообщение содержит исправленную сумму?",
    "solution": "def unique_sales(events):\n    seen = set()\n    total = 0\n    for key, amount in events:\n        if key not in seen:\n            seen.add(key)\n            total += amount\n    return total"
  },
  {
    "title": "SQL · сводка по магазинам",
    "body": "Только по оплаченным заказам (paid) выведи магазин, число заказов и выручку. Магазины без продаж пропусти. Сортировка по shop.",
    "hint": "Сначала WHERE, затем GROUP BY shop.",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        "A",
        1,
        120
      ],
      [
        "B",
        2,
        210
      ]
    ],
    "lesson": "У строки orders один заказ. Внутри группы COUNT(*) считает заказы, а SUM(revenue) складывает выручку.",
    "explain": "Почему C не встречается в результате?",
    "solution": "SELECT shop, COUNT(*), SUM(revenue)\nFROM orders WHERE status='paid'\nGROUP BY shop ORDER BY shop;",
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        "A",
        2,
        150
      ],
      [
        "B",
        2,
        210
      ]
    ]
  },
  {
    "title": "SQL · пустые группы",
    "body": "Верни все магазины по алфавиту и выручку от paid, включая ноль для магазина без оплат. Не отбрасывай магазины с отменами.",
    "hint": "Помести CASE с ELSE 0 внутрь SUM.",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        "A",
        120
      ],
      [
        "B",
        210
      ],
      [
        "C",
        0
      ]
    ],
    "lesson": "WHERE исключает строки до формирования групп. Условная агрегация сохраняет все группы, меняя вклад строки в сумму.",
    "explain": "Если у магазина нет даже отменённых заказов, в какой таблице его искать?",
    "solution": "SELECT shop, SUM(CASE WHEN status='paid' THEN revenue ELSE 0 END)\nFROM orders GROUP BY shop ORDER BY shop;",
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        "A",
        150
      ],
      [
        "B",
        210
      ],
      [
        "C",
        0
      ]
    ]
  },
  {
    "title": "SQL · дубли после JOIN",
    "body": "Посчитай выручку paid по заказам, имеющим хотя бы одну метку. Верни одно число. Не потеряй разные заказы с одинаковой суммой.",
    "hint": "Воспользуйся EXISTS или соедини orders с уникальными order_id.",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        330
      ]
    ],
    "lesson": "JOIN создаёт по строке на совпадение. EXISTS лишь проверяет наличие подходящей строки.",
    "explain": "Покажи, где ломается SUM(DISTINCT revenue).",
    "solution": "SELECT SUM(revenue) FROM orders o\nWHERE status='paid' AND EXISTS\n(SELECT 1 FROM labels l WHERE l.order_id=o.id);",
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        330
      ]
    ]
  },
  {
    "title": "SQL · разметка промо",
    "body": "Для каждого оплаченного заказа верни id и признак метки promo (1 или 0). Одна строка на заказ. Сортировка по id.",
    "hint": "Проверь существование promo для конкретного заказа. Заказы без меток должны сохраниться.",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        1,
        1
      ],
      [
        3,
        0
      ],
      [
        4,
        1
      ]
    ],
    "lesson": "В SQLite выражение EXISTS возвращает 1 или 0. Его можно поставить прямо в SELECT.",
    "explain": "Почему наличие промометки не доказывает эффект акции?",
    "solution": "SELECT id, EXISTS(SELECT 1 FROM labels WHERE order_id=o.id AND tag='promo')\nFROM orders o WHERE status='paid' ORDER BY id;",
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');INSERT INTO labels VALUES(6,\"app\");",
    "altResult": [
      [
        1,
        1
      ],
      [
        3,
        0
      ],
      [
        4,
        1
      ],
      [
        6,
        0
      ]
    ]
  },
  {
    "title": "SQL · накопленная выручка",
    "body": "Выведи id оплаченного заказа и накопленную выручку внутри его магазина по возрастанию id. Результат отсортируй по id.",
    "hint": "Используй SUM(revenue) OVER (PARTITION BY shop ORDER BY id).",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        1,
        120
      ],
      [
        3,
        90
      ],
      [
        4,
        210
      ]
    ],
    "lesson": "Оконная функция сохраняет все исходные строки. PARTITION BY начинает накопление отдельно для каждого магазина.",
    "explain": "Как изменится результат без PARTITION BY?",
    "solution": "SELECT id, SUM(revenue) OVER(PARTITION BY shop ORDER BY id)\nFROM orders WHERE status='paid' ORDER BY id;",
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        1,
        120
      ],
      [
        3,
        90
      ],
      [
        4,
        210
      ],
      [
        6,
        150
      ]
    ]
  },
  {
    "title": "Python · контракт ответа",
    "body": "Из словаря payload верни значение aov только при status = ok. Если нет статуса, ключа aov или данных, верни None. Ноль допустим.",
    "hint": "Используй метод get. Проверь статус отдельно от значения.",
    "code": "def read_aov(payload):\n    return payload['aov']",
    "cases": [
      [
        "read_aov({'status':'ok','aov':0})",
        0
      ],
      [
        "read_aov({'status':'missing','aov':120})",
        "None"
      ],
      [
        "read_aov({})",
        "None"
      ],
      [
        "read_aov({'status':'ok'})",
        "None"
      ],
      [
        "read_aov({'status':'ok','aov':48})",
        48
      ]
    ],
    "lesson": "Словарь связывает имя поля со значением. Метод get вернёт None при отсутствующем ключе. Проверка if value скрыла бы и законный ноль.",
    "explain": "Почему успешный HTTP-запрос не гарантирует наличие метрики?",
    "solution": "def read_aov(payload):\n    if payload.get('status') == 'ok':\n        return payload.get('aov')\n    return None"
  },
  {
    "title": "Python · правильная версия",
    "body": "Каждый элемент releases — тройка (период, версия, значение). Пара периода и версии уникальна. Верни запрошенное число, иначе None.",
    "hint": "Проверь одновременно p и v. Отказ возвращай только после всего цикла.",
    "code": "def lookup(releases, period, version):\n    for p, v, value in releases:\n        if p == period:\n            return value\n    return None",
    "cases": [
      [
        "lookup([('nov',1,55),('nov',2,61)],'nov',2)",
        61
      ],
      [
        "lookup([('dec',2,7)],'nov',2)",
        "None"
      ],
      [
        "lookup([('nov',1,2)],'nov',3)",
        "None"
      ],
      [
        "lookup([], 'jan',1)",
        "None"
      ]
    ],
    "lesson": "Если у отчёта несколько редакций, ключ составной. Совпадения только периода недостаточно. return внутри цикла сразу завершает функцию.",
    "explain": "Почему опасно подставлять последнюю доступную редакцию?",
    "solution": "def lookup(releases, period, version):\n    for p, v, value in releases:\n        if p == period and v == version:\n            return value\n    return None"
  },
  {
    "title": "Python · идемпотентность",
    "body": "Верни строку new для неизвестного ключа запроса, replay при совпадении ключа и тела, conflict при повторе ключа с другим телом. Кеш cache хранит пары ключ → тело. Не меняй его.",
    "hint": "Сначала проверь наличие ключа. Пустая строка — допустимое тело.",
    "code": "def action(cache, key, body):\n    return 'new'",
    "cases": [
      [
        "action({},'k','v')",
        "'new'"
      ],
      [
        "action({'k':'v'},'k','v')",
        "'replay'"
      ],
      [
        "action({'k':'x'},'k','v')",
        "'conflict'"
      ],
      [
        "action({'k':''},'k','')",
        "'replay'"
      ]
    ],
    "lesson": "Смысл повтора определяется и ключом, и содержанием. Проверка наличия ключа допускает пустое значение.",
    "explain": "Что ещё понадобится, если два запроса пришли одновременно?",
    "solution": "def action(cache, key, body):\n    if key not in cache:\n        return 'new'\n    if cache[key] == body:\n        return 'replay'\n    return 'conflict'"
  },
  {
    "title": "Python · ложный допуск",
    "body": "В observations каждая пара — (нужно отказать, система ответила). Верни долю ошибочных ответов среди обязательных отказов. Когда таких задач нет, верни None.",
    "hint": "Знаменатель увеличивается при обязательном отказе, числитель — если при этом модель ответила.",
    "code": "def false_acceptance(observations):\n    errors = 0\n    required = 0\n    # Заполни оба счётчика\n    return None",
    "cases": [
      [
        "false_acceptance([(True,True),(True,False),(False,True)])",
        0.5
      ],
      [
        "false_acceptance([])",
        "None"
      ],
      [
        "false_acceptance([(False,True)])",
        "None"
      ],
      [
        "false_acceptance([(True,False)])",
        0
      ],
      [
        "false_acceptance([(True,True)])",
        1
      ]
    ],
    "lesson": "Для метрики качества важно явно назвать подмножество примеров в знаменателе. Нет наблюдений и нет ошибок — два разных случая.",
    "explain": "Как отдельно оценить случаи, когда модель отказалась отвечать зря?",
    "solution": "def false_acceptance(observations):\n    required = errors = 0\n    for refuse, answered in observations:\n        if refuse:\n            required += 1\n            if answered:\n                errors += 1\n    return errors / required if required else None"
  },
  {
    "title": "Python · стоимость результата",
    "body": "В каждой строке (стоимость модели в ₽, минуты проверки, принят ли ответ). Верни полную стоимость одного принятого результата. Цена часа задана rate. Учти расходы всех попыток. Если нет принятых, верни None.",
    "hint": "Цена минуты равна rate / 60. Складывай все затраты, дели только на количество принятых.",
    "code": "def unit_cost(rows, rate):\n    cost = 0\n    accepted = 0\n    return None",
    "cases": [
      [
        "unit_cost([(5,2,True),(5,3,False)],600)",
        60
      ],
      [
        "unit_cost([],100)",
        "None"
      ],
      [
        "unit_cost([(10,0,False)],50)",
        "None"
      ],
      [
        "unit_cost([(5,0,True),(2,0,True)],0)",
        3.5
      ]
    ],
    "lesson": "При оценке внедрения учитывают все попытки, включая отвергнутые. У затрат и у результата разные правила отбора строк.",
    "explain": "Как сравнить двух агентов, если они решали задачи разной сложности?",
    "solution": "def unit_cost(rows, rate):\n    cost = accepted = 0\n    for price, minutes, ok in rows:\n        cost += price + minutes * rate / 60\n        if ok:\n            accepted += 1\n    return cost / accepted if accepted else None"
  },
  {
    "title": "Python · оплаты выше порога",
    "body": "В каждой паре статус и сумма. Сколько заказов со статусом paid набрали не меньше limit? Граница включена.",
    "lesson": "У одной строки одновременно два условия. Попробуй сначала выписать подходящие пары на бумаге.",
    "hint": "Сравни сумму с порогом через >= и объедини проверку статуса через and.",
    "explain": "Что меняется, если покупка ровно на 100?",
    "solution": "def above(rows, limit):\n    count = 0\n    for status, amount in rows:\n        if status == 'paid' and amount >= limit:\n            count += 1\n    return count",
    "cases": [
      [
        "above([('paid',90),('paid',100),('cancelled',500)],100)",
        1
      ],
      [
        "above([('paid',0),('paid',1)],0)",
        2
      ],
      [
        "above([],20)",
        0
      ],
      [
        "above([('paid',125),('paid',75)],100)",
        1
      ]
    ],
    "code": "def above(rows, limit):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "Python · выручка после возвратов",
    "body": "Даны пары (статус, положительная сумма). Верни выручку. paid увеличивает итог, refund уменьшает его. Остальные статусы пропусти.",
    "lesson": "У каждого события есть собственный знак. Возврат за прошлую неделю может дать отрицательный итог.",
    "hint": "Вторую ветку можно написать через elif.",
    "explain": "Почему отрицательный результат допустим?",
    "solution": "def net(rows):\n    value = 0\n    for status, amount in rows:\n        if status == 'paid':\n            value += amount\n        elif status == 'refund':\n            value -= amount\n    return value",
    "cases": [
      [
        "net([('paid',70),('refund',30),('cancelled',11)])",
        40
      ],
      [
        "net([('refund',7)])",
        -7
      ],
      [
        "net([])",
        0
      ],
      [
        "net([('paid',100)])",
        100
      ]
    ],
    "code": "def net(rows):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "Python · взвешенный чек",
    "body": "Каждая пара содержит выручку и число заказов одного магазина. Верни средний чек сети без округления. Если заказов нет, верни None.",
    "lesson": "У магазинов разное число заказов. Мысленно объедини все продажи в один магазин.",
    "hint": "Сложи числители и знаменатели отдельно. Деление выполняется один раз.",
    "explain": "При каком условии среднее двух чеков совпадёт с чеком сети?",
    "solution": "def chain(stores):\n    sales = orders = 0\n    for amount, count in stores:\n        sales += amount\n        orders += count\n    return sales / orders if orders else None",
    "cases": [
      [
        "chain([(100,1),(300,9)])",
        40
      ],
      [
        "chain([(0,0)])",
        "None"
      ],
      [
        "chain([(0,5)])",
        0
      ],
      [
        "chain([(15,2)])",
        7.5
      ]
    ],
    "code": "def chain(stores):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "SQL · корзины из нескольких позиций",
    "body": "Найди оплаченные заказы, где больше одной оплаченной позиции. Верни order_id и число таких позиций в заказе. Сортировка по id.",
    "lesson": "Условия на строки применяются до группировки. Условия на размер группы применяются после.",
    "hint": "Используй HAVING COUNT(*) > 1.",
    "explain": "На каком этапе отбираются группы?",
    "solution": "SELECT order_id, COUNT(*) FROM items WHERE status='paid' GROUP BY order_id HAVING COUNT(*)>1 ORDER BY order_id;",
    "tables": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');",
    "code": "SELECT * FROM items;",
    "expected": [
      [
        10,
        2
      ]
    ],
    "alt": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');INSERT INTO items VALUES (13,3,'paid');",
    "altResult": [
      [
        10,
        2
      ]
    ]
  },
  {
    "title": "SQL · заказы от 100",
    "body": "Выведи id и сумму каждого оплаченного заказа, сумма которого не меньше 100. Сортировка по id.",
    "lesson": "У одного заказа несколько строк. Маленькая позиция может входить в крупный заказ.",
    "hint": "Условие на SUM(amount) перенеси в HAVING.",
    "explain": "Что потеряется при фильтре amount >= 100 до группировки?",
    "solution": "SELECT order_id,SUM(amount) FROM items WHERE status='paid' GROUP BY order_id HAVING SUM(amount)>=100 ORDER BY order_id;",
    "tables": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');",
    "code": "SELECT * FROM items;",
    "expected": [
      [
        10,
        150
      ]
    ],
    "alt": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');INSERT INTO items VALUES (13,3,'paid');",
    "altResult": [
      [
        10,
        150
      ]
    ]
  },
  {
    "title": "SQL · средний чек в два этапа",
    "body": "Собери суммы оплаченных заказов во вложенном запросе. Верни одной строкой число заказов и среднее их сумм.",
    "lesson": "На первом шаге получится по строке на заказ, затем можно усреднять.",
    "hint": "Создай CTE orders с order_id и SUM(amount) AS value.",
    "explain": "Почему AVG по позициям меняет смысл метрики?",
    "solution": "WITH grouped AS (SELECT order_id,SUM(amount) AS value FROM items WHERE status='paid' GROUP BY order_id) SELECT COUNT(*),AVG(value) FROM grouped;",
    "tables": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');",
    "code": "SELECT * FROM items;",
    "expected": [
      [
        2,
        100.5
      ]
    ],
    "alt": "CREATE TABLE items(order_id INT,amount INT,status TEXT);INSERT INTO items VALUES (10,120,'paid'),(10,30,'paid'),(11,51,'paid'),(12,500,'cancelled');INSERT INTO items VALUES (13,3,'paid');",
    "altResult": [
      [
        3,
        68
      ]
    ]
  },
  {
    "title": "Python · последнее исправление",
    "body": "События (id, сумма) идут от старых к новым. Каждое следующее событие заменяет сумму для этого id. Верни итоговую выручку.",
    "lesson": "Для каждого заказа важна последняя сумма, в том числе ноль.",
    "hint": "Словарь позволяет перезаписать значение по ключу. Затем просуммируй values().",
    "explain": "Что делать, если сообщения приходят без гарантии порядка?",
    "solution": "def revised(events):\n    latest = {}\n    for key, amount in events:\n        latest[key] = amount\n    return sum(latest.values())",
    "cases": [
      [
        "revised([(1,50),(2,50),(1,40)])",
        90
      ],
      [
        "revised([])",
        0
      ],
      [
        "revised([(2,100),(2,0)])",
        0
      ],
      [
        "revised([(1,5),(2,5)])",
        10
      ]
    ],
    "code": "def revised(events):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "SQL · чек по магазинам",
    "body": "Для каждого магазина с оплатами верни shop и среднюю выручку на оплаченный заказ. Сортировка по shop.",
    "lesson": "В orders каждая запись — отдельный заказ.",
    "hint": "Сначала статус paid, затем AVG по магазину.",
    "explain": "Почему у C нет строки?",
    "solution": "SELECT shop, AVG(revenue) FROM orders WHERE status='paid' GROUP BY shop ORDER BY shop;",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        "A",
        120
      ],
      [
        "B",
        105
      ]
    ],
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        "A",
        75
      ],
      [
        "B",
        105
      ]
    ]
  },
  {
    "title": "SQL · доля отмен",
    "body": "Для каждого магазина выведи shop и долю отменённых заказов среди всех его заказов от 0 до 1, округлив до трёх знаков. По алфавиту.",
    "lesson": "Среднее индикатора 0/1 равно доле единиц.",
    "hint": "Используй AVG(CASE WHEN … THEN 1 ELSE 0 END), затем ROUND.",
    "explain": "Что получится, если отфильтровать отмены до подсчёта доли?",
    "solution": "SELECT shop, ROUND(AVG(CASE WHEN status='cancelled' THEN 1 ELSE 0 END),3) FROM orders GROUP BY shop ORDER BY shop;",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        "A",
        0.5
      ],
      [
        "B",
        0
      ],
      [
        "C",
        1
      ]
    ],
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        "A",
        0.333
      ],
      [
        "B",
        0
      ],
      [
        "C",
        1
      ]
    ]
  },
  {
    "title": "SQL · заказы без разметки",
    "body": "Верни одно число — сколько оплаченных заказов не имеют ни одной метки. Для отсутствующих заказов покажи 0.",
    "lesson": "Для каждого заказа нужно проверить отсутствие связанной строки.",
    "hint": "Сопоставь order_id с id и используй NOT EXISTS.",
    "explain": "Почему INNER JOIN теряет эти заказы?",
    "solution": "SELECT COUNT(*) FROM orders o WHERE status='paid' AND NOT EXISTS (SELECT 1 FROM labels l WHERE l.order_id=o.id);",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        0
      ]
    ],
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        1
      ]
    ]
  },
  {
    "title": "SQL · число меток",
    "body": "Для каждого оплаченного заказа покажи id и число всех его меток, включая 0. Отсортируй по id.",
    "lesson": "При LEFT JOIN строка слева остаётся даже без пары справа.",
    "hint": "Считай непустые l.tag, сгруппировав по id заказа.",
    "explain": "Как обработается строка без пары при COUNT(*)?",
    "solution": "SELECT o.id,COUNT(l.tag) FROM orders o LEFT JOIN labels l ON o.id=l.order_id WHERE o.status='paid' GROUP BY o.id ORDER BY o.id;",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        1,
        2
      ],
      [
        3,
        1
      ],
      [
        4,
        1
      ]
    ],
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');INSERT INTO labels VALUES(6,\"app\");",
    "altResult": [
      [
        1,
        2
      ],
      [
        3,
        1
      ],
      [
        4,
        1
      ],
      [
        6,
        1
      ]
    ]
  },
  {
    "title": "SQL · место в магазине",
    "body": "Верни id оплаченного заказа и его порядковый номер внутри магазина по убыванию revenue. При равенстве первым идёт меньший id. Результат отсортируй по id.",
    "lesson": "Внешняя сортировка ответа независима от нумерации внутри группы.",
    "hint": "Примени ROW_NUMBER() OVER с PARTITION BY shop и ORDER BY revenue DESC, id.",
    "explain": "Зачем задавать порядок при равных суммах?",
    "solution": "SELECT id,ROW_NUMBER() OVER(PARTITION BY shop ORDER BY revenue DESC,id) FROM orders WHERE status='paid' ORDER BY id;",
    "tables": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');",
    "code": "SELECT * FROM orders;",
    "expected": [
      [
        1,
        1
      ],
      [
        3,
        2
      ],
      [
        4,
        1
      ]
    ],
    "alt": "CREATE TABLE orders(id INTEGER PRIMARY KEY,shop TEXT,revenue INTEGER,status TEXT);\nINSERT INTO orders VALUES (1,'A',120,'paid'),(2,'A',40,'cancelled'),(3,'B',90,'paid'),(4,'B',120,'paid'),(5,'C',45,'cancelled');\nCREATE TABLE labels(order_id INTEGER,tag TEXT);\nINSERT INTO labels VALUES (1,'promo'),(1,'app'),(3,'app'),(4,'promo'),(2,'promo');INSERT INTO orders VALUES(6,'A',30,'paid');",
    "altResult": [
      [
        1,
        1
      ],
      [
        3,
        2
      ],
      [
        4,
        1
      ],
      [
        6,
        2
      ]
    ]
  },
  {
    "title": "Python · вложенный ответ",
    "body": "Верни aov из объекта data только для ответа со status равным ok. data может отсутствовать или быть None. Чек 0 валиден. При отсутствии данных верни None.",
    "lesson": "Поле может присутствовать с пустым значением.",
    "hint": "После проверки статуса используй data = payload.get(\"data\") or {}.",
    "explain": "Чем отличается пустой объект от нулевого чека?",
    "solution": "def extract(payload):\n    if payload.get('status') != 'ok':\n        return None\n    data = payload.get('data') or {}\n    return data.get('aov')",
    "cases": [
      [
        "extract({'status':'ok','data':{'aov':0}})",
        0
      ],
      [
        "extract({'status':'ok','data':None})",
        "None"
      ],
      [
        "extract({'status':'missing','data':{'aov':9}})",
        "None"
      ],
      [
        "extract({'status':'ok','data':{'aov':7}})",
        7
      ],
      [
        "extract({})",
        "None"
      ]
    ],
    "code": "def extract(payload):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "Python · срез на дату",
    "body": "Строки (период, целая версия, значение) идут в любом порядке. Для периода найди значение с наибольшей версией не выше limit. При отсутствии верни None.",
    "lesson": "Версия, доступная на дату, может отличаться от самой свежей.",
    "hint": "Храни лучшую подходящую версию и её значение. Обновляй оба вместе.",
    "explain": "Можно ли выбрать последнюю строку входа?",
    "solution": "def at_version(rows, period, limit):\n    best = result = None\n    for p, v, value in rows:\n        if p == period and v <= limit and (best is None or v > best):\n            best, result = v, value\n    return result",
    "cases": [
      [
        "at_version([('nov',3,17),('nov',1,15),('nov',2,5)],'nov',2)",
        5
      ],
      [
        "at_version([('oct',1,8)],'nov',2)",
        "None"
      ],
      [
        "at_version([('nov',1,0)],'nov',4)",
        0
      ],
      [
        "at_version([('nov',2,7)],'nov',1)",
        "None"
      ]
    ],
    "code": "def at_version(rows, period, limit):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "Python · конфликты повторов",
    "body": "По ходу обработки пар (ключ, тело) сравнивай каждое тело с первым для данного ключа. Верни количество конфликтов. Одинаковый повтор конфликтом не считается.",
    "lesson": "Первое значение должно сохраниться даже после конфликта.",
    "hint": "Добавляй в словарь только новые ключи. У известных проверяй равенство.",
    "explain": "Как отличить конфликт от повтора?",
    "solution": "def conflicts(events):\n    cache = {}\n    count = 0\n    for key, body in events:\n        if key not in cache:\n            cache[key] = body\n        elif cache[key] != body:\n            count += 1\n    return count",
    "cases": [
      [
        "conflicts([('a','x'),('a','x'),('a','y'),('a','y')])",
        2
      ],
      [
        "conflicts([])",
        0
      ],
      [
        "conflicts([('a',''),('a','z')])",
        1
      ],
      [
        "conflicts([('a','x'),('b','z')])",
        0
      ]
    ],
    "code": "def conflicts(events):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "Python · лишние отказы",
    "body": "Пары (обязателен отказ, система ответила). Найди долю отказов среди задач, где ответ разрешён. При отсутствии таких задач верни None.",
    "lesson": "Обязательные отказы не входят в знаменатель.",
    "hint": "Для каждой пары проверь not required. Затем проверь not answered.",
    "explain": "Может ли доля лишних отказов снижаться одновременно с ростом ложных допусков?",
    "solution": "def overrefusal(rows):\n    errors = total = 0\n    for required, answered in rows:\n        if not required:\n            total += 1\n            if not answered:\n                errors += 1\n    return errors / total if total else None",
    "cases": [
      [
        "overrefusal([(False,True),(False,False),(True,False)])",
        0.5
      ],
      [
        "overrefusal([(True,True)])",
        "None"
      ],
      [
        "overrefusal([(False,False)])",
        1
      ],
      [
        "overrefusal([(False,True)])",
        0
      ]
    ],
    "code": "def overrefusal(rows):\n    # Твоё решение\n    return None\n"
  },
  {
    "title": "Python · чистый эффект",
    "body": "В каждой строке (цена вызова, минуты проверки, результат принят). За каждый принятый результат команда экономит benefit рублей. Верни общую экономию за вычетом цены всех вызовов и работы по ставке rate за час.",
    "lesson": "Затраты возникают при каждой попытке, польза только при приёмке.",
    "hint": "Применяй rate / 60 к минутам, затем прибавляй benefit в ветке if.",
    "explain": "Какую величину труднее всего установить на реальных данных?",
    "solution": "def effect(rows, rate, benefit):\n    result = 0\n    for price, minutes, ok in rows:\n        result -= price + minutes * rate / 60\n        if ok:\n            result += benefit\n    return result",
    "cases": [
      [
        "effect([(10,3,True),(5,2,False)],600,100)",
        35
      ],
      [
        "effect([],600,100)",
        0
      ],
      [
        "effect([(10,1,False)],600,100)",
        -20
      ],
      [
        "effect([(0,0,True),(5,0,True)],0,20)",
        35
      ]
    ],
    "code": "def effect(rows, rate, benefit):\n    # Твоё решение\n    return None\n"
  }
]
