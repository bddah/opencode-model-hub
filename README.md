# Model Hub для OpenCode V2

Один пакет на основе [teamo-monitor](https://github.com/bddah/opencode-teamo-monitor) и [model-toggles](https://github.com/bddah/opencode-model-toggles). Открыть панель: `/model-hub` или `Mod+Shift+H`. Интерфейс на русском и английском.

## Установка

Установите зависимости в папке проекта (`npm install`). Добавьте запись в массив `plugins` в `~/.config/opencode/opencode.jsonc`, сохранив остальные настройки. Пример для локальной папки:

```jsonc
{
  "plugins": [
    { "package": "E:/YandexDisk/coding_oc/opencode-model-hub", "options": { "intervalMinutes": 20, "notify": "file" } }
  ]
}
```

При переходе отключите `teamo-monitor`, `teamo-pareto` и `model-toggles`, чтобы избежать двойного опроса и наложения выключателей. Новый пакет не импортирует историю, настройки и исключения из старых хранилищ. При необходимости перенесите свои оценки в `quality.json`. Подтвердите доступ GUI к `server-rpc` в Desktop.

## Работа

- **Каталог**: поиск, управление провайдерами и моделями. У TeamoRouter рядом с моделью указаны входная и выходная цены, качество и скидка. Массовое действие применяется ко всему провайдеру и недоступно при поиске. Сброс снимает только ограничения Model Hub, не меняет конфиг и не очищает историю цен.
- **Цены и Парето**: выберите точку на графике или строку на границе Парето и переключите модель в карточке. Фильтр «Только доступные в OpenCode» пересчитывает границу для оставшихся моделей. Сопоставление строгое: провайдер `teamorouter` и точный ID модели. Чужие цены другим провайдерам не приписываются. Модели только из прайса можно сравнивать, но не включать.
- Прайс загружается с `https://teamorouter.com/models` при запуске и затем каждые 20 минут по умолчанию. Сбой загрузки не блокирует каталог. Порог изменения цены по умолчанию 5%, для скидок фиксируется любое изменение. `notify`: `log` (по умолчанию), `file` (report.md) или `off`. Оценки из `quality.json` задаются вручную, неизвестным моделям назначается `fallback`. Синхронизация дополняет этот файл, но не добавляет моделей в OpenCode.

Инструменты `hub`: `list`, `set_provider`, `set_model`, `set_provider_models`, `reset`, `prices`, `best_value`, `tiered`, `discounts`, `changes`, `status`. Для рейтинга только доступных моделей вызовите `hub.best_value({availableOnly:true})`. Оценка выгоды: `quality / (input + outputWeight * output)`.

RPC `model-hub`: `list`, `setProvider`, `setModel`, `setProviderModels`, `reset`, `snapshot`, `refresh`, `updateModels`, `tieredPricing`. Схемы в `rpc.ts`.

Проверка с Node 24: `npm run check` и `npm test`. Интеграционный тест использует тестовый прайс и имитацию API Desktop, не изменяя рабочий каталог.
