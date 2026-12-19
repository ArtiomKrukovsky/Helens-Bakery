# Spec Delta

## MODIFIED Requirements

### Requirement: Меню в подвале
The footer SHALL offer the same categories as the catalogue filter — «Все», «Торты», «Пирожные», «Трайфлы», «Капкейки», «Бомбоньерки», «Кейкпопсы и эскимо» — and SHALL let the user jump to a category of the catalogue.

#### Scenario: Состав меню в подвале
- **WHEN** пользователь смотрит на меню в подвале
- **THEN** он видит «Все», «Торты», «Пирожные», «Трайфлы», «Капкейки», «Бомбоньерки», «Кейкпопсы и эскимо»
- **AND** пункта «Тарталетки» среди них нет

#### Scenario: Выбор категории в подвале
- **WHEN** пользователь выбирает «Торты» в подвале
- **THEN** витрина фильтруется по тортам
- **AND** страница прокручивается к витрине
