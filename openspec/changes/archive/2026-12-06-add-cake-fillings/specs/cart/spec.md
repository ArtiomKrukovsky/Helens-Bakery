# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
