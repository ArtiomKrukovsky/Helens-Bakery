## ADDED Requirements

### Requirement: Время получения
The order form SHALL collect a required receipt time together with the receipt date, in 15-minute steps. The receipt date and time SHALL NOT be in the past in Europe/Minsk. The receipt time SHALL be sent in the order payload, shown in the Telegram message and validated by the Worker.

#### Scenario: Поля даты и времени
- **WHEN** пользователь открывает шаг «Оформление»
- **THEN** он видит поля «Дата получения» и «Время получения»
- **AND** время выбирается с шагом 15 минут

#### Scenario: Пустое время
- **WHEN** пользователь нажимает «Отправить заказ», не указав время
- **THEN** у поля времени появляется ошибка «Выберите время получения.»
- **AND** запрос не отправляется

#### Scenario: Время в прошлом
- **WHEN** дата или время получения раньше текущего момента по Минску
- **THEN** у поля даты или времени появляется ошибка
- **AND** запрос не отправляется

#### Scenario: Время в уведомлении
- **WHEN** заказ успешно отправлен
- **THEN** в Telegram-уведомлении указано время получения в формате ЧЧ:ММ

### Requirement: Белорусский телефон
The contact field SHALL accept a phone, Telegram or Instagram. When the contact looks like a phone number, the form and the Worker SHALL accept only Belarusian numbers: +375, 375 or 80 with code 17, 25, 29, 33 or 44 and seven digits. Other phone numbers SHALL be rejected with a Russian error.

#### Scenario: Белорусский номер
- **WHEN** пользователь вводит телефон +375 (29) 123-45-67
- **THEN** ошибки нет и заказ можно отправить

#### Scenario: Иностранный номер
- **WHEN** пользователь вводит телефон +7 999 123-45-67
- **THEN** у поля контакта появляется ошибка «Поддерживаются только белорусские номера: +375 (29) XXX-XX-XX.»
- **AND** запрос не отправляется

#### Scenario: Telegram или Instagram
- **WHEN** пользователь вводит ник Telegram или Instagram
- **THEN** значение принимается как контакт

#### Scenario: Worker проверяет телефон
- **WHEN** в Worker приходит заказ с телефонным контактом не из Беларуси
- **THEN** Worker отвечает 400 `invalid_request` и не отправляет сообщение в Telegram

### Requirement: Поле имени
The name field placeholder SHALL be «Ваше имя» and the empty-name error SHALL be «Укажите ваше имя.».

#### Scenario: Подсказка в поле имени
- **WHEN** пользователь открывает шаг «Оформление»
- **THEN** в поле имени указан placeholder «Ваше имя»
- **AND** при пустой отправке появляется ошибка «Укажите ваше имя.»
