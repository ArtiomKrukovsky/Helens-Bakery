# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
