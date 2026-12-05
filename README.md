# Helen's Bakery

Витрина десертов ручной работы: торты, пирожные и тарталетки. Сайт не принимает оплату:
корзина собирает заказ, а оформление происходит в Instagram.

## Стек

- React 19 + TypeScript
- Vite
- CSS Modules + глобальные дизайн-токены
- ESLint (flat config, typescript-eslint, react-hooks)

## Запуск

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # проверка типов + production-сборка в dist/
npm run preview  # локальный просмотр production-сборки
npm run lint
```

## Структура

```
src/
  components/        # Header, Hero, ProductGrid, ProductCard, CartDrawer, Story,
                     # HowToOrder, Delivery, Footer
  components/art/    # SVG-иллюстрации десертов (CakeCardArt, HeroCakeArt)
  context/           # корзина (useReducer + localStorage) и тосты
  data/products.ts   # десерты, цены за кг и за штуку, категории, минимум
  lib/format.ts      # формат цены и количества
  config.ts          # ссылка на Instagram
  styles/global.css  # токены, сброс, общие примитивы
public/
  images/products/   # фото десертов
  icons/delivery/    # иконки самовывоза, курьера и Яндекс Доставки
```

## Что стоит заменить перед публикацией

- `src/config.ts`: ссылка на Instagram.
- `src/data/products.ts`: состав, цены за килограмм и за штуку, минимальный заказ. Валюта — белорусский рубль (`Br`).
- `src/components/Delivery`: условия самовывоза и доставки, стоимость и адрес.
- Фотографии: каталог перенесён из `D:\Projects\Angular\Confectionery-UI`. Локально лежат только
  4 фото (`public/images/products/`), остальные 5 ссылок в исходном проекте отдают 404 — для них
  используется SVG-иллюстрация. Фото принадлежат сторонним сайтам (embassy.by, brioche.by,
  sugarspunrun.com), перед публикацией нужны собственные снимки.
- Два описания в исходном каталоге — заглушки lorem ipsum («Торт Наполеон», «Торт Ангелы Черри»).
