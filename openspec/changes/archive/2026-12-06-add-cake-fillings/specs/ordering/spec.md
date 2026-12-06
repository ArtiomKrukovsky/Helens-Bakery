# Spec Delta

## MODIFIED Requirements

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
