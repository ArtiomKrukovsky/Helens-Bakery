# catalog Specification

## Purpose

Витрина показывает ассортимент кондитерской и позволяет отфильтровать его по категориям.

## Requirements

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
The add button SHALL confirm the addition and then return to its initial state. For a cake with fillings, the button SHALL open the configure dialog instead of adding immediately.

#### Scenario: Добавление в корзину
- **WHEN** пользователь нажимает «В корзину» у позиции без начинок
- **THEN** кнопка показывает «Добавлено»
- **AND** появляется уведомление о добавлении
- **AND** через короткое время кнопка возвращается в состояние «В корзину»

#### Scenario: Торт с начинками
- **WHEN** пользователь нажимает «В корзину» у торта с начинками
- **THEN** открывается диалог настройки торта
- **AND** позиция не добавляется, пока начинка не выбрана

### Requirement: Диалог настройки торта
The configure dialog SHALL show a large cake preview, the cake name, its price per kilogram, the filling options and a confirm button, in a wide two-column layout.

#### Scenario: Открытие диалога
- **WHEN** открывается настройка торта
- **THEN** диалог открывается по центру экрана шириной до 780 px
- **AND** слева видно крупное превью торта, справа — название, цену за килограмм, варианты начинки и кнопку добавления

#### Scenario: Превью меняется с начинкой
- **WHEN** пользователь выбирает начинку
- **THEN** превью торта показывает ягоды и оттенок выбранной начинки
- **AND** под превью подписано название начинки

#### Scenario: Узкий экран
- **WHEN** ширина экрана меньше 720 px
- **THEN** превью и выбор начинки располагаются в одну колонку

### Requirement: Диалог ведёт себя как модальный
The configure dialog SHALL trap focus, close on Escape or cancel and return focus to the card button.

#### Scenario: Закрытие диалога
- **WHEN** пользователь нажимает Escape или «Отмена»
- **THEN** диалог закрывается без добавления
- **AND** фокус возвращается на кнопку «В корзину»
