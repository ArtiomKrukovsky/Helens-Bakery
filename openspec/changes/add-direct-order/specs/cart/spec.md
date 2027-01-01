# Spec Delta

## MODIFIED Requirements

### Requirement: Корзина ведёт себя как модальный диалог
The cart drawer SHALL trap focus across all steps (cart, order form, success), close on Escape and return focus to the control that opened it.

#### Scenario: Закрытие клавишей Escape
- **WHEN** корзина открыта и пользователь нажимает Escape
- **THEN** корзина закрывается
- **AND** фокус возвращается на кнопку, которая её открыла

#### Scenario: Фокус внутри корзины
- **WHEN** пользователь перемещает фокус клавишей Tab на шаге корзины, оформления или успеха
- **THEN** фокус остаётся внутри корзины, включая поля формы и ссылки

## ADDED Requirements

### Requirement: Очистка корзины после заказа
The cart SHALL clear all lines only after the order endpoint accepted the order. On a failed send the cart SHALL remain unchanged.

#### Scenario: Заказ принят
- **WHEN** сервер принял заказ
- **THEN** все строки корзины очищаются и сохраняются пустыми между визитами

#### Scenario: Ошибка отправки
- **WHEN** сервер вернул ошибку или запрос не дошёл
- **THEN** состав и количество в корзине остаются прежними
