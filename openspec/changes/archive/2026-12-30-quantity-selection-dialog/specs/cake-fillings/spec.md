# Spec Delta

## MODIFIED Requirements

### Requirement: Опции только у позиций, где они заданы
An item without option groups SHALL go through the selection dialog with no option block, so only the quantity is chosen there. An item that declares option groups SHALL ask for them in the same dialog before adding.

#### Scenario: Позиция без опций
- **WHEN** пользователь открывает окно для «Наполеона»
- **THEN** блока выбора опций в окне нет
- **AND** пользователь выбирает только количество

#### Scenario: Позиция с опциями
- **WHEN** пользователь открывает окно для «Капкейка шоколадного»
- **THEN** в окне предлагается выбрать начинку
- **AND** без выбора обязательной начинки кнопка добавления недоступна
