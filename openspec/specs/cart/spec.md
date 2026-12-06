# cart Specification

## Purpose

Корзина собирает выбранные десерты, считает количество и сумму и сохраняет выбор между визитами.

## Requirements

### Requirement: Добавление начинает с минимального количества
Adding a product SHALL set its quantity to the product's minimum quantity.

#### Scenario: Добавление торта
- **WHEN** пользователь добавляет торт с минимумом 1 кг
- **THEN** в корзине появляется 1 кг

#### Scenario: Добавление пирожного
- **WHEN** пользователь добавляет пирожное с минимумом 4 шт.
- **THEN** в корзине появляется 4 шт.

### Requirement: Шаг количества зависит от способа продажи
Quantities SHALL change by 0.5 kg for per-kilogram items and by 1 piece for per-piece items.

#### Scenario: Увеличение веса торта
- **WHEN** пользователь увеличивает количество торта на 1 кг
- **THEN** количество становится 1,5 кг

#### Scenario: Увеличение числа пирожных
- **WHEN** пользователь увеличивает количество пирожных
- **THEN** количество растёт на 1 шт.

### Requirement: Количество ограничено минимумом и максимумом
Quantity SHALL stay between the product's minimum and 10 kg for cakes or 20 pieces for desserts.

#### Scenario: Достигнут минимум
- **WHEN** количество равно минимальному
- **THEN** кнопка уменьшения недоступна

#### Scenario: Достигнут максимум
- **WHEN** количество равно максимуму
- **THEN** дальнейшее увеличение не меняет количество

### Requirement: Удаление позиции
The cart SHALL let the user remove a line completely.

#### Scenario: Удаление из корзины
- **WHEN** пользователь нажимает «Удалить» у позиции
- **THEN** позиция исчезает из корзины

### Requirement: Итоговая сумма
The cart total SHALL equal the sum of price multiplied by quantity for every line.

#### Scenario: Сумма по весу
- **WHEN** в корзине 1,5 кг торта по 37,5 Br за кг
- **THEN** итог равен 56,25 Br

### Requirement: Счётчик в шапке
The header counter SHALL add the piece quantity of every line and one per kilogram line, including separate lines of the same cake with different fillings.

#### Scenario: Смешанная корзина
- **WHEN** в корзине торт на вес и 4 пирожных
- **THEN** счётчик в шапке показывает 5

#### Scenario: Два вкуса одного торта
- **WHEN** в корзине два Медовика на вес с разными начинками
- **THEN** счётчик в шапке показывает 2

### Requirement: Сохранение корзины между визитами
The cart SHALL persist between visits, including the chosen filling, and SHALL restore only valid lines.

#### Scenario: Перезагрузка страницы
- **WHEN** пользователь перезагружает страницу
- **THEN** состав корзины и начинки сохраняются

#### Scenario: Некорректное сохранённое значение
- **WHEN** сохранённое количество выходит за допустимые границы или начинка больше не существует
- **THEN** строка приводится к допустимому значению или отбрасывается

### Requirement: Пустая корзина
An empty cart SHALL explain the state and offer a way back to the catalogue.

#### Scenario: Открытие пустой корзины
- **WHEN** пользователь открывает пустую корзину
- **THEN** показано «Корзина пуста»
- **AND** есть кнопка «К витрине», которая закрывает корзину и прокручивает к витрине

### Requirement: Корзина ведёт себя как модальный диалог
The cart drawer SHALL trap focus, close on Escape and return focus to the control that opened it.

#### Scenario: Закрытие клавишей Escape
- **WHEN** корзина открыта и пользователь нажимает Escape
- **THEN** корзина закрывается
- **AND** фокус возвращается на кнопку, которая её открыла

#### Scenario: Фокус внутри корзины
- **WHEN** пользователь перемещает фокус клавишей Tab
- **THEN** фокус остаётся внутри корзины

### Requirement: Строка корзины хранит начинку
A cart line for a cake with fillings SHALL show the chosen filling.

#### Scenario: Начинка в корзине
- **WHEN** в корзине лежит Медовик с начинкой «Вишня»
- **THEN** в строке указано «Начинка: Вишня»

### Requirement: Разные начинки одного торта — разные строки
The cart SHALL keep a separate line for each filling of the same cake.

#### Scenario: Два вкуса одного торта
- **WHEN** пользователь добавил Медовик с вишней и Медовик с малиной
- **THEN** в корзине две отдельные строки
- **AND** количество и сумма считаются по каждой строке отдельно
