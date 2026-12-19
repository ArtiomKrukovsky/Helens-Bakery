# navigation Specification

## Purpose

Навигация связывает разделы страницы, даёт доступ к корзине и повторяет порядок секций.

## Requirements

### Requirement: Меню в шапке повторяет порядок страницы
The header SHALL show «Меню», «Как заказать» and «Доставка» in that order.

#### Scenario: Порядок пунктов меню
- **WHEN** пользователь смотрит шапку на широком экране
- **THEN** пункты идут в порядке «Меню», «Как заказать», «Доставка»

### Requirement: Переход по якорю
Selecting a header item SHALL scroll to the matching section.

#### Scenario: Переход к доставке
- **WHEN** пользователь выбирает «Доставка»
- **THEN** страница прокручивается к секции доставки

### Requirement: Мобильное меню
On narrow screens the horizontal menu SHALL be replaced by a burger menu with the same links.

#### Scenario: Узкий экран
- **WHEN** ширина экрана меньше 900 px
- **THEN** горизонтальное меню скрыто
- **AND** кнопка меню открывает список тех же ссылок

#### Scenario: Закрытие мобильного меню
- **WHEN** пользователь выбирает ссылку или нажимает Escape
- **THEN** мобильное меню закрывается

### Requirement: Кнопка корзины в шапке
The cart button SHALL show the current item count and SHALL open the cart.

#### Scenario: Пустая корзина
- **WHEN** в корзине нет позиций
- **THEN** счётчик у кнопки скрыт

#### Scenario: Корзина с позициями
- **WHEN** в корзине есть позиции
- **THEN** кнопка показывает их количество
- **AND** нажатие открывает корзину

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

### Requirement: Быстрый переход к меню
The page SHALL offer a skip link to the catalogue for keyboard users.

#### Scenario: Первый Tab на странице
- **WHEN** пользователь нажимает Tab в начале страницы
- **THEN** появляется ссылка «Перейти к меню»
- **AND** она ведёт к витрине
