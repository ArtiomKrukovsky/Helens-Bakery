# cart Specification

## Purpose

Корзина собирает выбранные десерты, считает количество и сумму и сохраняет выбор между визитами.

## Requirements

### Requirement: Добавление с выбранным количеством
Adding an item from the selection dialog SHALL use the quantity chosen there, clamped between the item's minimum and its maximum. Adding the same line again SHALL add the chosen quantity to the existing quantity and SHALL NOT exceed the maximum.

#### Scenario: Добавление торта
- **WHEN** пользователь выбрал 2 кг «Классического медовика» по 45 Br за кг и подтвердил добавление
- **THEN** в корзине появляется строка с 2 кг
- **AND** сумма строки равна 90 Br

#### Scenario: Добавление пирожного
- **WHEN** пользователь выбрал 6 шт. капкейка и подтвердил добавление
- **THEN** в корзине появляется 6 шт.

#### Scenario: Минимум по умолчанию
- **WHEN** пользователь подтвердил добавление, не меняя количество в окне
- **THEN** в корзину попадает минимальное количество позиции

#### Scenario: Повторное добавление той же строки
- **WHEN** в корзине 1 кг «Наполеона», а пользователь добавил ещё 1,5 кг
- **THEN** в строке становится 2,5 кг
- **AND** сумма пересчитывается по новому количеству

#### Scenario: Предел при повторном добавлении
- **WHEN** суммарное количество той же строки превышает максимум
- **THEN** количество строки равно максимуму: 10 кг для тортов на вес или 20 шт. для штучных позиций

#### Scenario: Разные наборы опций
- **WHEN** пользователь добавляет ту же позицию с другим набором опций
- **THEN** это отдельная строка корзины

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

#### Scenario: Торт весом 2 кг
- **WHEN** минимум позиции — 2 кг
- **THEN** уменьшить количество ниже 2 кг нельзя
- **AND** увеличивать можно шагом 0,5 кг до 10 кг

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
The header counter SHALL add the piece quantity of every line and one per kilogram line, including separate lines of the same cake with different option sets.

#### Scenario: Смешанная корзина
- **WHEN** в корзине торт на вес и 6 капкейков
- **THEN** счётчик в шапке показывает 7

#### Scenario: Два вкуса одного торта
- **WHEN** в корзине «Открытый медовик» с ягодной прослойкой и «Открытый медовик» с карамельной
- **THEN** счётчик в шапке показывает 2

### Requirement: Сохранение корзины между визитами
The cart SHALL persist between visits, including the chosen options, and SHALL restore only valid lines.

#### Scenario: Перезагрузка страницы
- **WHEN** пользователь перезагружает страницу
- **THEN** состав корзины и выбранные опции сохраняются

#### Scenario: Некорректное сохранённое значение
- **WHEN** сохранённое количество выходит за допустимые границы или опция больше не существует
- **THEN** строка приводится к допустимому значению или отбрасывается

#### Scenario: Корзина прошлой версии
- **WHEN** в браузере осталось сохранение от прежнего каталога
- **THEN** оно не восстанавливается
- **AND** корзина открывается пустой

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

### Requirement: Строка корзины хранит выбранные опции
A cart line SHALL show every chosen option with its group label.

#### Scenario: Опции в корзине
- **WHEN** в корзине «Открытый медовик» с прослойкой «Ягодная» и формой «Сердце»
- **THEN** в строке указаны «Прослойка: Ягодная» и «Форма торта: Сердце»

#### Scenario: Копирование заказа
- **WHEN** пользователь копирует заказ
- **THEN** в тексте у позиции перечислены те же опции

#### Scenario: Форма по умолчанию
- **WHEN** в корзину добавлен «Открытый медовик» с прослойкой «Ягодная» без раскрытия «Дополнительно»
- **THEN** в строке указаны «Прослойка: Ягодная» и «Форма торта: Круг»

### Requirement: Разные наборы опций — разные строки
The cart SHALL keep a separate line for each option set of the same item.

#### Scenario: Две начинки одного капкейка
- **WHEN** пользователь добавил капкейк с карамелью и капкейк с апельсиновой начинкой
- **THEN** в корзине две отдельные строки
- **AND** количество и сумма считаются по каждой строке отдельно
