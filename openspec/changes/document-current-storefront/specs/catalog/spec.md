# Spec Delta

## Purpose

Витрина показывает ассортимент кондитерской и позволяет отфильтровать его по категориям.

## ADDED Requirements

### Requirement: Витрина показывает весь каталог по умолчанию
The storefront SHALL show every catalogue item when the page opens.

#### Scenario: Первый показ витрины
- **WHEN** пользователь открывает страницу
- **THEN** витрина показывает все позиции каталога
- **AND** фильтр «Все» отмечен как активный

### Requirement: Фильтрация по категории
The storefront SHALL show only the items of the selected category and SHALL mark the active filter.

#### Scenario: Выбор категории
- **WHEN** пользователь выбирает «Пирожные»
- **THEN** витрина показывает только позиции категории «Пирожные»
- **AND** кнопка «Пирожные» отмечена как нажатая

#### Scenario: Возврат ко всем позициям
- **WHEN** пользователь выбирает «Все»
- **THEN** витрина снова показывает все позиции каталога

### Requirement: Карточка показывает сведения о десерте
Each product card SHALL show the category label, name, description, price and an add-to-cart control.

#### Scenario: Просмотр карточки
- **WHEN** пользователь смотрит карточку десерта
- **THEN** на ней видны категория, название, описание, цена и кнопка «В корзину»

### Requirement: Запасная иллюстрация без фотографии
A card without a photo SHALL show the illustrated cake fallback instead of an image.

#### Scenario: У позиции нет фотографии
- **WHEN** у позиции не задана фотография
- **THEN** карточка показывает иллюстрацию десерта

### Requirement: Бейдж минимального количества
A piece-priced item marked as count-limited SHALL show the «от N шт.» badge on its card.

#### Scenario: Пирожное с минимумом
- **WHEN** позиция продаётся поштучно и отмечена как ограниченная по количеству
- **THEN** на карточке виден бейдж «от N шт.»

### Requirement: Подтверждение добавления
The add button SHALL confirm the addition and then return to its initial state.

#### Scenario: Добавление в корзину
- **WHEN** пользователь нажимает «В корзину»
- **THEN** кнопка показывает «Добавлено»
- **AND** появляется уведомление о добавлении
- **AND** через короткое время кнопка возвращается в состояние «В корзину»
