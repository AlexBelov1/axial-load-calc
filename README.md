# Калькулятор осевых нагрузок

Мобильное приложение для расчёта осевых нагрузок автопоезда
(тягач + полуприцеп) и проверки соответствия ПП РФ № 2200.

## Стек
- Vanilla HTML/CSS/JS (без сборки)
- Capacitor 6 (Android + iOS)
- PWA-ready (manifest + service worker)

## Запуск в браузере
Открыть `www/index.html` в Chrome, включить DevTools → режим устройства.

## Сборка
```bash
npm install
npx cap sync
npx cap open android
npx cap open ios
