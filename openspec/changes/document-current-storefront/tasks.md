# Tasks

## 1. Сверка спек с кодом

- [ ] 1.1 Сверить `catalog` с `src/data/products.ts` и `ProductCard`: категории, состав карточки, бейдж «от N шт.», запасная иллюстрация. Готово, когда каждое требование подтверждается кодом или отмечено расхождение.
- [ ] 1.2 Сверить `pricing` с `src/lib/format.ts` и `ProductCard`: суффикс «/кг», вес за штуку, форматирование. Готово, когда примеры 37,5 → «37,5 Br» и 56,25 → «56,25 Br» совпадают с кодом.
- [ ] 1.3 Сверить `cart` с `CartProvider` и `CartDrawer`: шаг 0,5 кг / 1 шт., лимиты 10 кг / 20 шт., счётчик, localStorage, модальный диалог. Готово, когда каждое требование подтверждается кодом.
- [ ] 1.4 Сверить `ordering` с `CartDrawer`, `HowToOrder`, `Delivery` и `config.ts`: копирование заказа, ссылка на Instagram, три шага, варианты получения, отсутствие email и Telegram. Готово, когда каждое требование подтверждается кодом.
- [ ] 1.5 Сверить `navigation` с `Header`, `Footer` и `App`: порядок «Меню → Как заказать → Доставка», якоря, мобильное меню, счётчик корзины, скип-линк. Готово, когда каждое требование подтверждается кодом.

## 2. Проверка артефактов

- [ ] 2.1 Запустить `openspec validate document-current-storefront --strict` и убедиться, что нет ошибок и предупреждений.
- [ ] 2.2 Проверить, что в `proposal.md` перечислены ровно пять capability и у каждой есть файл `specs/<capability>/spec.md`.

## Workflow follow-up

- Archive the change after review; archiving copies the five specs into `openspec/specs/`.
- После архивации `openspec list --specs` должен показать пять capability.
