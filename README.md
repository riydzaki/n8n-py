# Иван Фролов | Внутренние сервисы и автоматизация

[Портфолио на русском и английском](https://riydzaki.github.io/n8n-py/) · [Сайты](https://riydzaki.github.io/n8n-py/sites/) · [Telegram](https://t.me/riydzakidev)

Пишу на Python и TypeScript с помощью Codex, собираю сценарии в n8n. В обоих проектах можно посмотреть, как обрабатываются неполные данные.

## Отчёт для продавца WB/Ozon

[Демо](https://riydzaki.github.io/n8n-py/demos/wb-ai-ops/) · [Видео пересчёта, 30 с](https://riydzaki.github.io/n8n-py/demos/wb-ai-ops/#replay) · [Python и сценарий n8n](demos/wb-ai-ops/) · [Тесты](tests/test_wb_ozon.py)

Скрипт проверяет выгрузку, считает маржу и прогнозирует, на сколько дней хватит каждого товара. Из 36 тестовых позиций в расчёт попали 33. Две записи неполные, одна устарела. В видео меняю статус одной записи в копии CSV и запускаю Python заново. В отчёте появляется прогноз запаса на 16 дней.

На сайте показан готовый отчёт на вымышленных данных. Текст сводки подготовлен заранее. Демо работает без доступа к кабинетам продавцов и без отправки сообщений в Telegram.

## Кабинет покупателя B2B

[Демо](https://riydzaki.github.io/buyer-cabinet-demo/) · [Код на React и TypeScript](https://github.com/riydzaki/buyer-cabinet-demo) · [Тесты](https://github.com/riydzaki/buyer-cabinet-demo/blob/main/tests/order.test.mjs)

В тестовом задании сделал сверку заказа со счётом. На старте в счёте 9 из 10 позиций. В меню «Демо» можно сменить этап на «На согласовании», согласовать заявку и сравнить два PDF. Исправил переносы в мобильной таблице. При ширине экрана 390 пикселей полное название товара занимает две строки вместо девяти.

## More examples

[Try the lead validator](https://riydzaki.github.io/n8n-py/#pipeline) in Russian or English. It runs locally in the browser, shows the HTTP 200 and 400 paths and previews the Telegram message.

### Included files

- `workflows/triage-inbound-leads-ai.json`: 13-node n8n inbound lead webhook workflow with pre-LLM JS schema validation, OpenAI `gpt-4o-mini` structured scoring, priority routing, Telegram sales alert, and HTTP 200/400/502 responses.
- `workflows/notify-telegram-on-error.json`: Error Trigger workflow that catches unhandled failures and sends the failed node name, error message, and execution URL to Telegram.
- `demos/playwright_booking_bot.py`: Isolated Playwright account contexts with per-account proxy, saved `storage_state`, and exponential retry backoff.
- `demos/catalog_parser.py`: Extracts product names, SKUs, prices and availability from Product JSON-LD in a saved HTML page and exports them to CSV.

Save a catalog or product page that contains Product JSON-LD as `catalog.html`, then run:

```bash
python demos/catalog_parser.py catalog.html products.csv
```

## Local tests

```bash
python -m unittest discover -s tests -v
```
