# ordering Specification

## Purpose

Заказ оформляется в Instagram: витрина собирает состав, а подтверждение, оплата и доставка происходят в переписке.

## Requirements

### Requirement: Копирование состава заказа
The cart SHALL copy a text order with one line per item and the total. A line with a filling SHALL include the filling name.

#### Scenario: Успешное копирование
- **WHEN** пользователь нажимает «Скопировать заказ»
- **THEN** в буфер обмена попадает список позиций с количеством и строкой «Итого»
- **AND** появляется уведомление «Заказ скопирован — вставьте его в Instagram»

#### Scenario: Позиция с начинкой
- **WHEN** в заказе есть торт с начинкой
- **THEN** его строка содержит название начинки

#### Scenario: Буфер обмена недоступен
- **WHEN** скопировать заказ не удалось
- **THEN** появляется уведомление «Не удалось скопировать заказ»

### Requirement: Переход в Instagram
Every order call-to-action SHALL open the Instagram profile in a new tab.

#### Scenario: Кнопка «Написать в Instagram»
- **WHEN** пользователь нажимает «Написать в Instagram»
- **THEN** профиль открывается в новой вкладке

### Requirement: Инструкция по заказу
The page SHALL explain the order in three steps.

#### Scenario: Секция «Как заказать»
- **WHEN** пользователь доходит до секции «Как заказать»
- **THEN** он видит шаги «Выберите десерт», «Напишите в Instagram» и «Испеку к дате»

### Requirement: Варианты получения заказа
The page SHALL show pickup and delivery as the two ways to receive an order.

#### Scenario: Секция «Доставка»
- **WHEN** пользователь доходит до секции «Доставка»
- **THEN** он видит варианты «Самовывоз» и «Доставка»
- **AND** у доставки указаны способы «Яндекс Доставка» и «Персональная доставка»

### Requirement: Единственный канал связи
The site SHALL offer Instagram as its only contact channel and SHALL NOT show email or Telegram contacts.

#### Scenario: Проверка контактов
- **WHEN** пользователь ищет способ связаться
- **THEN** на странице есть только ссылка на Instagram
- **AND** нет ссылок с адресом электронной почты или Telegram
