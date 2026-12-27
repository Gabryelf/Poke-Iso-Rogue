<div align="center">
  <img src="https://github.com/Gabryelf/Poke-Iso-Rogue/docs/logo/logo-readme.gif" width="700" style="border-radius: 50%;">
</div>

<div align="center">

**Изометрический покемон-рогалик на React Native (Expo)**

Выбирай тренера, собирай команду из шести покемонов и сражайся на изометрическом поле в реальном времени.

![React Native](https://img.shields.io/badge/React%20Native-0.7x-61DAFB?style=flat-square&logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK-000020?style=flat-square&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Version](https://img.shields.io/badge/version-0.0.1-FFD700?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-8B00FF?style=flat-square)

</div>

---

## ✨ Что уже работает

- 🏟️ **Лобби с тремя вкладками** — персонаж, коллекция и покедекс
- 👤 **Выбор тренера** — Эш, Мисти и Брок с уникальными бонусами (например, «водные покемоны получают +10% к атаке»)
- 📋 **Сбор команды** — до 6 покемонов, добавление и удаление одним тапом
- 🗺️ **Изометрический бой** — проекция мира `(x, y)` на экран с сортировкой сущностей по глубине (painter's algorithm)
- 🤖 **Простой ИИ врага** — враг преследует игрока, покемон следует за тренером
- 👆 **Управление свайпом** — экранное смещение преобразуется обратно в мировые координаты
- ⚙️ **Игровой цикл** — обновление через `react-native-game-engine` с ограничением `delta` для стабильности


## 🛠 Технологии

- **React Native + Expo** — кроссплатформенность, запуск через Expo Go
- **TypeScript** — типизированное состояние игры
- **React Context** — глобальное состояние (тренер, команда, экран)
- **react-native-game-engine** — игровой цикл
- **PanResponder** — управление жестами


## 🚀 Запуск

```bash
# 1. Клонируйте репозиторий
git clone https://github.com/your-username/Poke-Iso-Rogue.git
cd Poke-Iso-Rogue/poke-iso-rogue

# 2. Установите зависимости
npm install

# 3. Запустите
npx expo start
```

Затем откройте приложение в **Expo Go** (Android/iOS) или эмуляторе.

## 🗺 Дорожная карта

- [ ] Заменить цветные заглушки на спрайты из `assets/`
- [ ] Рендер тайлов — изометрическая сетка карты
- [ ] Боевая система: атаки, энергия, урон с учётом типов
- [ ] Бонусы тренеров в бою (сейчас только описаны)
- [ ] Эволюция покемонов (звёзды 0–7)
- [ ] Система настроения (`mood`)
- [ ] Покедекс: карта, вики, задания, магазин, достижения
- [ ] Редкость и лут: `common` / `rare` / `epic`


## 📄 Лицензия

MIT — делайте что хотите, только не ловите нами покемонов без разрешения Nintendo 😉
