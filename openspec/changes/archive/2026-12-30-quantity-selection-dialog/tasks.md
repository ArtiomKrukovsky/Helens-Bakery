# Tasks

## 1. Общие правила количества и форматирование

- [x] 1.1 Вынести `stepOf`, `maxOf`, `clamp` (как `clampQuantity`) и константы `MAX_KG = 10`, `MAX_PIECES = 20` из `src/context/CartProvider.tsx` в новый `src/lib/quantity.ts`; подключить их в `CartProvider.tsx` вместо локальных функций
- [x] 1.2 В `src/lib/format.ts` добавить `weightCaptionParts(product): string[]` и собрать `formatWeightCaption` из этих частей (поведение строки не меняется)

## 2. Корзина

- [x] 2.1 В `src/context/cartContext.ts` расширить `add`: `(productId: string, selection?: OptionSelection, quantity?: number) => void`
- [x] 2.2 В `src/context/CartProvider.tsx` передать количество в действие `add`: новая строка — `clampQuantity(product, quantity)`, существующая — `clampQuantity(product, current + quantity)`; при отсутствии аргумента использовать `product.minQuantity`; `increment`, `decrement`, `remove` и ключи строк не менять

## 3. Окно выбора

- [x] 3.1 В `src/components/CakeConfigurator/CakeConfigurator.tsx` добавить состояние `quantity` (стартует с `product.minQuantity`), поле «Количество» после групп опций: степпер «− / значение / +» с `aria-label` и `aria-live`, подсказка «Шаг 0,5 кг · до 10 кг» / «Шаг 1 шт. · до 20 шт.», блокировка кнопок на границах через `stepOf` / `maxOf` / `clampQuantity` и `formatQuantity`
- [x] 3.2 В `CakeConfigurator.tsx` поменять надстрочник на «Количество» для позиций без опций, подпись кнопки подтверждения на «Добавить в корзину · ${formatPrice(product.price * quantity)}», а `onConfirm` — на `(selection, quantity)`
- [x] 3.3 В `src/components/CakeConfigurator/CakeConfigurator.module.css` оформить степпер и подсказку по макету (`mockup/quantity.css`, `.qdQty`, `.stepper`), проверить узкий экран (одна колонка)

## 4. Карточка

- [x] 4.1 В `src/components/ProductCard/ProductCard.tsx` заменить кнопку на «Выбрать…» с шевроном ›, `handleAdd` всегда открывает окно, `handleConfigured(selection, quantity)` передаёт количество в `add`; сохранить «Добавлено» с галочкой на 1,2 с, уведомление и `aria-label` «Выбрать вес / Выбрать количество» и «… в корзине»; убрать неиспользуемый `hasOptions` и `PlusIcon`
- [x] 4.2 В `src/components/ProductCard/ProductCard.module.css` закрепить строку цены и кнопки (`flex-wrap: nowrap`, `min-width: 0` у цены, `flex: 0 0 auto` у кнопки) и добавить `.nowrap` для частей подписи; в `ProductCard.tsx` отрисовать подпись частями из `weightCaptionParts`

## 5. Проверка

- [x] 5.1 В браузере на 1280, 622 и 390 px: у всех 28 карточек кнопка «Выбрать…» в одной строке с ценой, без переносов и переполнений; клик открывает окно и не меняет корзину до подтверждения; Esc, «Отмена» и клик по фону закрывают без добавления; фокус возвращается на кнопку
- [x] 5.2 Проверить сценарии: «Наполеон» 1,5 кг → «Добавить в корзину · 67,5 Br» и строка 1,5 кг в корзине; «Бомбоньерка» 5 шт. с обязательными группами; «Открытый медовик» с «Дополнительно» и формой «Круг»; шаг, минимум и максимум; повторное добавление суммирует и упирается в 10 кг / 20 шт.; повторное открытие окна сбрасывает количество к минимуму; корзина после перезагрузки страницы сохраняется
- [x] 5.3 Запустить `npm run build`, `npm run lint` и `openspec validate quantity-selection-dialog --strict`; все команды должны завершиться с кодом 0; консоль браузера без ошибок

## Workflow follow-up

- После проверки пользователем заархивировать изменение и синхронизировать спеки `catalog`, `cake-fillings`, `cart`.
- Закоммитить только относящиеся к изменению файлы; пуш — после явного разрешения пользователя.
