# pricing Specification

## Purpose

Цены показываются в белорусских рублях и зависят от способа продажи — за килограмм или за штуку.

## Requirements

### Requirement: Цена торта за килограмм
A per-kilogram item SHALL show its price with the «/кг» suffix and the note «вес от N кг», where N is the item's minimum weight. An item with a known piece weight SHALL also show it as «1 шт. — N».

#### Scenario: Карточка торта на вес
- **WHEN** позиция продаётся за килограмм с минимумом 1,5 кг
- **THEN** цена показана с суффиксом «/кг»
- **AND** под ценой указано «вес от 1,5 кг»

#### Scenario: Торт весом 2 кг
- **WHEN** минимум позиции — 2 кг
- **THEN** под ценой указано «вес от 2 кг»

#### Scenario: Пирожное на вес
- **WHEN** позиция продаётся за килограмм и у неё указан вес штуки 40 г
- **THEN** под ценой указано «вес от 1 кг · 1 шт. — 40 г»

### Requirement: Цена позиции за штуку
A per-piece item SHALL show its price without a unit suffix and its piece weight label when known. The label MAY be a range and MAY use grams or kilograms.

#### Scenario: Карточка пирожного
- **WHEN** позиция продаётся поштучно и вес известен
- **THEN** цена показана без суффикса
- **AND** под ценой указано «100 г за шт.»

#### Scenario: Вес записан диапазоном
- **WHEN** вес позиции задан как «150–200 г»
- **THEN** под ценой указано «150–200 г за шт.»
- **AND** для рулета весом «1–1,2 кг» — «1–1,2 кг за шт.»

#### Scenario: Вес позиции неизвестен
- **WHEN** позиция продаётся поштучно и вес не задан
- **THEN** под ценой указано «за шт.»

### Requirement: Формат цены
Prices SHALL be formatted for Russian locale with at most two decimal places and the «Br» suffix.

#### Scenario: Дробная цена
- **WHEN** цена равна 37.5
- **THEN** она показана как «37,5 Br»

#### Scenario: Цена с копейками
- **WHEN** итог равен 56.25
- **THEN** он показан как «56,25 Br»

### Requirement: Формат количества
Quantity SHALL be shown in kilograms or pieces according to the pricing model.

#### Scenario: Вес торта
- **WHEN** количество торта равно 1.5
- **THEN** оно показано как «1,5 кг»

#### Scenario: Число пирожных
- **WHEN** количество пирожных равно 4
- **THEN** оно показано как «4 шт.»
