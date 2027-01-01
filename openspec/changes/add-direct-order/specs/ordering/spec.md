# Spec Delta

## MODIFIED Requirements

### Requirement: Переход в Instagram
Every Instagram call-to-action SHALL open the Instagram profile in a new tab.

#### Scenario: Кнопка «Написать в Instagram»
- **WHEN** пользователь нажимает «Написать в Instagram» в корзине, при ошибке отправки или на экране успеха
- **THEN** профиль открывается в новой вкладке

### Requirement: Инструкция по заказу
The page SHALL explain the order in three steps: choose a dessert, place the order on the site and wait for confirmation.

#### Scenario: Секция «Как заказать»
- **WHEN** пользователь доходит до секции «Как заказать»
- **THEN** он видит шаги «Выберите десерт», «Оформите заказ» и «Испеку к дате»

#### Scenario: Второй шаг ведёт к оформлению
- **WHEN** пользователь читает второй шаг
- **THEN** шаг предлагает оформить заказ в корзине и говорит, что Instagram остаётся запасным вариантом

### Requirement: Единственный канал связи
The site SHALL offer Instagram as its only public contact channel and SHALL NOT publish email or Telegram contacts. The owner notification channel SHALL stay private and SHALL NOT be exposed on the site.

#### Scenario: Проверка контактов
- **WHEN** пользователь ищет способ связаться
- **THEN** на странице есть только ссылка на Instagram
- **AND** нет ссылок с адресом электронной почты или Telegram

## ADDED Requirements

### Requirement: Оформление заказа из корзины
The cart drawer SHALL offer «Оформить заказ» as its primary action and SHALL open the order form as a second step of the same drawer. «Написать в Instagram» and «Скопировать заказ» SHALL remain available as fallback actions.

#### Scenario: Главная кнопка корзины
- **WHEN** в корзине есть позиции и пользователь открывает корзину
- **THEN** главная кнопка называется «Оформить заказ»
- **AND** ниже остаются «Написать в Instagram» и «Скопировать заказ»

#### Scenario: Переход к форме
- **WHEN** пользователь нажимает «Оформить заказ»
- **THEN** в той же шторке открывается шаг «Оформление» с формой
- **AND** в шапке появляется кнопка «Вернуться в корзину»

#### Scenario: Возврат в корзину
- **WHEN** пользователь нажимает «Вернуться в корзину»
- **THEN** открывается шаг корзины с прежним составом и количеством

### Requirement: Поля формы заказа
The form SHALL collect name, contact, receipt date, fulfillment method («Самовывоз» or «Доставка»), an optional comment, a consent checkbox and a hidden honeypot field. The form SHALL NOT collect a delivery address: the address and delivery cost SHALL be agreed when the order is confirmed. The form SHALL keep entered values while the drawer is open.

#### Scenario: Состав формы
- **WHEN** пользователь открывает шаг «Оформление»
- **THEN** он видит поля «Имя», «Контакт для связи», «Дата получения», «Способ получения», «Комментарий» и согласие на обработку данных
- **AND** поля «Адрес доставки» в форме нет

#### Scenario: Скрытое поле против спама
- **WHEN** пользователь смотрит на форму
- **THEN** поле honeypot не видно и в него нельзя перейти клавишей Tab

#### Scenario: Данные сохраняются при ошибке
- **WHEN** отправка не удалась
- **THEN** введённые значения остаются в полях формы

### Requirement: Пояснение к способу получения
Under the fulfillment selector the form SHALL show a note for the selected method. For delivery the note SHALL state that the address and delivery cost are agreed on confirmation. For pickup the note SHALL state that the exact pickup address is provided on confirmation.

#### Scenario: Выбор доставки
- **WHEN** пользователь выбирает «Доставка»
- **THEN** появляется пояснение, что адрес и стоимость доставки согласуем при подтверждении заказа
- **AND** поле адреса не появляется и запрос адреса не требуется

#### Scenario: Выбор самовывоза
- **WHEN** пользователь выбирает «Самовывоз»
- **THEN** появляется пояснение «Точный адрес самовывоза сообщу при подтверждении заказа»
- **AND** поле адреса не появляется

### Requirement: Проверка полей заказа
The form SHALL validate required fields before sending and SHALL show a Russian error message next to each invalid field. The date SHALL NOT be earlier than today. The comment SHALL be optional.

#### Scenario: Пустая отправка
- **WHEN** пользователь нажимает «Отправить заказ», не заполнив обязательные поля
- **THEN** ошибки появляются у имени, контакта, даты и согласия
- **AND** фокус переходит к первому невалидному полю «Имя»
- **AND** запрос на сервер не отправляется

#### Scenario: Доставка без адреса
- **WHEN** выбрана «Доставка», заполнены остальные обязательные поля и отправка прошла проверку
- **THEN** ошибок адреса нет и запрос отправляется без поля адреса

#### Scenario: Дата в прошлом
- **WHEN** выбранная дата получения раньше сегодняшней
- **THEN** у поля даты появляется ошибка и запрос не отправляется

#### Scenario: Ошибка исчезает при исправлении
- **WHEN** пользователь исправляет или заполняет поле с ошибкой
- **THEN** сообщение этого поля исчезает

### Requirement: Согласие на обработку данных
The form SHALL require explicit consent to personal data processing before sending. The consent SHALL link to the privacy policy page.

#### Scenario: Согласие не отмечено
- **WHEN** пользователь не отметил согласие и нажимает «Отправить заказ»
- **THEN** у согласия появляется ошибка и запрос не отправляется

#### Scenario: Переход к политике
- **WHEN** пользователь нажимает «Политика конфиденциальности»
- **THEN** политика открывается в новой вкладке
- **AND** отметка согласия не меняется

### Requirement: Отправка заказа
The form SHALL send the order as a JSON POST to the configured order endpoint only after all fields pass validation. The submit button SHALL be disabled while the request is in flight and duplicate requests SHALL NOT be sent. Success SHALL require a successful response with an order number.

#### Scenario: Успешная отправка
- **WHEN** пользователь заполнил форму корректно и нажимает «Отправить заказ»
- **THEN** отправляется один POST-запрос с позициями, опциями, количеством, ценами, итогом и данными формы
- **AND** пока идёт запрос, кнопка заблокирована и подписана «Отправляю…»

#### Scenario: Повторное нажатие
- **WHEN** пользователь повторно нажимает кнопку, пока запрос ещё выполняется
- **THEN** второй запрос не отправляется

### Requirement: Уведомление владельца
The order endpoint SHALL deliver a Telegram message to the owner through a server-side bot. The message SHALL include the order number, submission time, customer name and contact, receipt date, fulfillment method, comment, every line with options, quantity, unit price and line total, and the order total. The message SHALL NOT include a delivery address. The bot token and chat id SHALL NOT be included in the client bundle.

#### Scenario: Состав уведомления
- **WHEN** заказ принят
- **THEN** владельцу приходит сообщение с номером заказа, контактом, датой и способом получения
- **AND** в сообщении перечислены все позиции с опциями, количеством, ценой за единицу, суммой строки и общим итогом

#### Scenario: Комментарий и самовывоз
- **WHEN** в заказе выбран самовывоз и оставлен комментарий
- **THEN** в сообщении указаны «самовывоз» и текст комментария

#### Scenario: Доставка без адреса
- **WHEN** в заказе выбрана доставка
- **THEN** в сообщении указано «Доставка»
- **AND** адрес доставки не запрашивается и не указывается

#### Scenario: Итог пересчитан на сервере
- **WHEN** клиент прислал итог, не совпадающий с суммой позиций
- **THEN** в уведомлении используется сумма, пересчитанная по позициям

### Requirement: Номер заказа
Each accepted order SHALL receive a unique number вида `HB-ГГГГММДД-ЧЧмм-XX`, where the date and time are in Europe/Minsk time.

#### Scenario: Ответ сервера
- **WHEN** заказ принят
- **THEN** ответ содержит номер заказа и время его создания
- **AND** тот же номер указан в уведомлении владельцу и на экране успеха

### Requirement: Защита endpoint заказа
The order endpoint SHALL accept only JSON POST requests from allowed origins. It SHALL limit request size and field lengths, validate the payload, and return an error for invalid data. A filled honeypot SHALL be acknowledged without sending a Telegram message. Telegram secrets SHALL be supplied only through server-side environment secrets.

#### Scenario: Чужой origin
- **WHEN** запрос приходит с origin, которого нет в списке разрешённых
- **THEN** endpoint отвечает 403 и уведомление не отправляется

#### Scenario: Заполненный honeypot
- **WHEN** в запросе непустое поле honeypot
- **THEN** endpoint отвечает успехом, но уведомление не отправляется

#### Scenario: Слишком большой или невалидный запрос
- **WHEN** тело запроса больше лимита или в нём не хватает обязательных полей
- **THEN** endpoint отвечает 413 или 400 и уведомление не отправляется

#### Scenario: Нет секретов на сервере
- **WHEN** на Worker не заданы токен бота или chat id
- **THEN** endpoint отвечает ошибкой и сайт показывает ошибку отправки

### Requirement: Экран успеха
After a successful send the drawer SHALL show a success step with the order number, submission date, order lines with options, total, «Вернуться на витрину» and «Написать в Instagram». The cart SHALL be cleared only after success.

#### Scenario: Успешный заказ
- **WHEN** сервер принял заказ
- **THEN** открывается шаг «Заказ отправлен» с номером заказа, датой, составом, опциями и итогом
- **AND** корзина очищается
- **AND** кнопка «Вернуться на витрину» закрывает шторку

#### Scenario: Повторное открытие корзины
- **WHEN** пользователь закрыл экран успеха и снова открыл корзину
- **THEN** корзина пуста

### Requirement: Ошибка отправки
If sending fails, including when the order endpoint is not configured, the form SHALL stay open with the entered data, show a clear error, and offer «Скопировать заказ» and «Написать в Instagram». The cart SHALL NOT be cleared and the success step SHALL NOT be shown.

#### Scenario: Сеть или сервер недоступны
- **WHEN** запрос завершился ошибкой сети или сервер вернул ошибку
- **THEN** остаётся шаг «Оформление» с заполненными полями
- **AND** видна ошибка «Не удалось отправить заказ» и запасные действия
- **AND** корзина не очищена

#### Scenario: Endpoint не настроен
- **WHEN** сайт собран без `VITE_ORDER_ENDPOINT`
- **THEN** отправка показывает ту же ошибку с запасными действиями
- **AND** заказ не помечается отправленным

### Requirement: Политика конфиденциальности
The site SHALL publish a privacy policy page that explains what personal data is collected, why, to whom it is sent, how long it is kept and how to contact the owner. The policy SHALL be reachable from the consent checkbox and the footer.

#### Scenario: Страница политики
- **WHEN** пользователь открывает ссылку «Политика конфиденциальности»
- **THEN** открывается страница с описанием обработки персональных данных
- **AND** она оформлена в визуальном стиле сайта и не содержит публичных контактов, кроме Instagram

#### Scenario: Ссылка в подвале
- **WHEN** пользователь прокручивает страницу до подвала
- **THEN** в подвале есть ссылка на политику конфиденциальности

### Requirement: Защита персональных данных
The order form SHALL NOT collect a delivery address and SHALL NOT persist personal data in browser storage, cookies, the URL or analytics. Personal data SHALL leave the browser only in the POST body to the configured order endpoint. The success step SHALL NOT show the customer's name or contact.

#### Scenario: Персональные данные не сохраняются
- **WHEN** пользователь заполнил имя, контакт и комментарий и открыл шаг «Оформление»
- **THEN** в `localStorage` и `sessionStorage` остаётся только корзина с товарами и опциями
- **AND** введённые имя, контакт и комментарий не попадают в хранилище браузера, URL и консоль

#### Scenario: Экран успеха без личных данных
- **WHEN** заказ успешно отправлен
- **THEN** экран успеха показывает номер, дату, состав и итог
- **AND** не показывает имя и контакт клиента
- **AND** состояние формы очищается

### Requirement: Защита логов и секретов
The order endpoint SHALL NOT log request bodies, personal data or secrets and SHALL send Telegram messages only to the configured owner chat. The bot token and chat id SHALL NOT be present in the client bundle.

#### Scenario: Логи и ответы без персональных данных
- **WHEN** Worker получает заказ или отклоняет некорректный запрос
- **THEN** Worker не пишет тело запроса, персональные данные и секреты в лог
- **AND** ответ об ошибке не содержит введённых значений, токена или chat id

#### Scenario: Сообщение только владельцу
- **WHEN** Worker отправляет уведомление в Telegram
- **THEN** используется только `TELEGRAM_CHAT_ID` из секретов Worker
- **AND** запрос не может задать другой chat id

#### Scenario: Секреты не попадают в клиент
- **WHEN** сайт собран в `dist/`
- **THEN** в клиентском бандле нет токена бота, chat id и других серверных секретов
- **AND** в клиенте есть только публичный URL order endpoint
