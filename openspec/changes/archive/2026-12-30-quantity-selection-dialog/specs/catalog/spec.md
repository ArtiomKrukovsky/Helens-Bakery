# Spec Delta

## MODIFIED Requirements

### Requirement: Карточка показывает сведения о десерте
Each product card SHALL show the category label, name, description, price and a «Выбрать…» button. The button SHALL keep the outline pill styling, SHALL sit in one row with the price and SHALL NOT wrap.

#### Scenario: Просмотр карточки
- **WHEN** пользователь смотрит карточку десерта
- **THEN** на ней видны категория, название, описание, цена и кнопка «Выбрать…» со стрелкой
- **AND** кнопка стоит в одной строке с ценой
- **AND** надпись на кнопке не переносится

### Requirement: Подтверждение добавления
Confirming in the dialog SHALL add the item, SHALL show the «Добавлено» state with a check mark on the card button and SHALL return the button to «Выбрать…» after a short pause.

#### Scenario: Добавление в корзину
- **WHEN** пользователь подтверждает добавление в окне выбора
- **THEN** кнопка на карточке показывает «Добавлено» с галочкой
- **AND** появляется уведомление о добавлении
- **AND** через короткое время кнопка возвращается в состояние «Выбрать…»

#### Scenario: Торт с начинками
- **WHEN** пользователь нажимает «Выбрать…» у «Красного бархата»
- **THEN** открывается окно выбора
- **AND** позиция не добавляется, пока не выбрана начинка

### Requirement: Диалог настройки десерта
The selection dialog SHALL open for every catalogue item, including an item without option groups. It SHALL show a large preview, the item name, its price in the item's pricing model, the option groups (when the item has them), a quantity fieldset and a confirm button, in a wide two-column layout. A group marked as advanced SHALL be collapsed under «Дополнительно» with its default option preselected.

#### Scenario: Открытие диалога
- **WHEN** открывается окно выбора
- **THEN** окно открывается по центру экрана шириной до 780 px
- **AND** слева видно крупное превью, справа — название, цену, опции (если есть), количество и кнопку добавления
- **AND** над названием у позиции с опциями стоит надпись «Настройте десерт», а у позиции без опций — «Количество»

#### Scenario: Цена в диалоге
- **WHEN** позиция продаётся за килограмм
- **THEN** в диалоге цена показана как «45 Br/кг · вес от 1,5 кг»
- **AND** у поштучной позиции — как «6 Br · 100 г за шт.»

#### Scenario: Несколько групп опций
- **WHEN** у позиции больше одной группы опций
- **THEN** каждая группа показана отдельным блоком со своим заголовком

#### Scenario: Расширенные настройки формы
- **WHEN** пользователь открывает настройку «Открытого медовика»
- **THEN** группа «Прослойка» показана сразу
- **AND** группа «Форма торта» свёрнута под переключателем «Дополнительно» и по умолчанию выбрано «Круг»
- **AND** после раскрытия «Дополнительно» доступны все семь форм
- **AND** позицию можно добавить, не раскрывая «Дополнительно», — с формой «Круг»

#### Scenario: Превью меняется с начинкой
- **WHEN** пользователь выбирает начинку, для которой задан рисунок
- **THEN** превью показывает её ягоды и оттенок
- **AND** под превью подписаны выбранные варианты

#### Scenario: Узкий экран
- **WHEN** ширина экрана меньше 720 px
- **THEN** превью и опции с количеством располагаются в одну колонку

### Requirement: Диалог ведёт себя как модальный
The selection dialog SHALL trap focus, close on Escape or cancel and return focus to the card button.

#### Scenario: Закрытие диалога
- **WHEN** пользователь нажимает Escape или «Отмена»
- **THEN** диалог закрывается без добавления
- **AND** фокус возвращается на кнопку «Выбрать…»

## ADDED Requirements

### Requirement: Кнопка карточки приглашает к выбору
The card button SHALL always open the selection dialog and SHALL NOT add the item by itself. Closing the dialog without confirming SHALL leave the card button unchanged and SHALL NOT change the cart.

#### Scenario: Кнопка открывает окно
- **WHEN** пользователь нажимает «Выбрать…» на любой карточке
- **THEN** открывается окно выбора
- **AND** позиция не добавляется, пока пользователь не подтвердит добавление

#### Scenario: Отмена в окне
- **WHEN** пользователь закрывает окно, не подтверждая добавление
- **THEN** кнопка на карточке остаётся «Выбрать…»
- **AND** позиция не добавляется

#### Scenario: Описание кнопки для программ чтения с экрана
- **WHEN** пользователь сфокусировался на кнопке карточки торта на вес
- **THEN** её доступное описание — «Выбрать вес «Название»»
- **AND** у штучной позиции — «Выбрать количество «Название»»

### Requirement: Строка цены и кнопки на карточке
The card footer SHALL keep the price and the button in a single non-wrapping row. Under the price, the weight caption SHALL wrap only between its parts separated by «·», never inside a part.

#### Scenario: Узкий экран
- **WHEN** пользователь смотрит карточку на ширине 390 px
- **THEN** цена и кнопка «Выбрать…» остаются в одной строке
- **AND** подпись под ценой не переносится внутри части и не вызывает горизонтальной прокрутки

### Requirement: Количество в окне выбора
The dialog SHALL include a quantity fieldset with a stepper: a decrease button, the current quantity and an increase button. The quantity SHALL start at the item's minimum, SHALL change by 0.5 kg for per-kilogram items and by 1 piece for per-piece items, and SHALL stay between the item's minimum and 10 kg or 20 pieces. Changing the quantity in the dialog SHALL NOT change the cart until the user confirms.

#### Scenario: Открытие для весовой позиции
- **WHEN** пользователь открывает окно для «Наполеона» с минимумом 1 кг
- **THEN** в блоке «Количество» показано «1 кг»
- **AND** кнопка уменьшения недоступна
- **AND** подсказка сообщает «Шаг 0,5 кг · до 10 кг»

#### Scenario: Открытие для штучной позиции
- **WHEN** пользователь открывает окно для «Бомбоньерки» с минимумом 5 шт.
- **THEN** в блоке «Количество» показано «5 шт.»
- **AND** кнопка уменьшения недоступна
- **AND** подсказка сообщает «Шаг 1 шт. · до 20 шт.»

#### Scenario: Шаг количества
- **WHEN** пользователь нажимает «+» у торта на вес
- **THEN** количество увеличивается на 0,5 кг
- **AND** у штучной позиции — на 1 шт.

#### Scenario: Границы количества
- **WHEN** количество равно минимуму позиции
- **THEN** кнопка уменьшения недоступна
- **AND** при количестве 10 кг или 20 шт. кнопка увеличения недоступна

#### Scenario: Итог на кнопке
- **WHEN** пользователь выбрал 1,5 кг «Наполеона» по 45 Br за кг
- **THEN** кнопка подтверждения показывает «Добавить в корзину · 67,5 Br»
- **AND** при изменении количества итог пересчитывается

#### Scenario: Количество не меняет цену за единицу
- **WHEN** пользователь увеличивает количество
- **THEN** цена за килограмм или за штуку в окне остаётся прежней

#### Scenario: Позиция без опций
- **WHEN** пользователь открывает окно для «Наполеона»
- **THEN** блока выбора опций в окне нет
- **AND** количество и итог доступны сразу

#### Scenario: Повторное открытие окна
- **WHEN** пользователь добавил позицию и снова нажал «Выбрать…» на её карточке
- **THEN** количество снова равно минимуму
- **AND** опции снова стоят по умолчанию

#### Scenario: Черновик не попадает в корзину
- **WHEN** пользователь изменил количество в окне и закрыл окно без подтверждения
- **THEN** количество в корзине не меняется
