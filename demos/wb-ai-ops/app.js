"use strict";

const $ = selector => document.querySelector(selector);
const icons = {
  play: "M6 4v16l13-8Z",
  flask: "M9 3h6m-5 0v7l-6 9q-.6 2 2 2h12q2.6 0 2-2l-6-9V3M8 14h8",
  left: "M20 12H4m7-7-7 7 7 7", right: "M4 12h16m-7-7 7 7-7 7",
  flow: "M6 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6v8m0 6a3 3 0 1 0 0-6 3 3 0 1 0 0 6M18 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6c0 8-12 3-12 8",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  search: "M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5",
  down: "m6 9 6 6 6-6", arrow: "m9 6 6 6-6 6",
  filter: "M3 5h18l-7 8v6l-4 2v-8z",
  sort: "M3 6h10M3 12h8M3 18h5M18 4v16m-3-3 3 3 3-3",
  copy: "M9 9h12v12H9zM5 15H3V3h12v2",
  send: "M21.8 3.6 18.5 20q-.3 1.3-1.6.5l-7-5.3L19 6.7 7.1 14.2 2 12.5q-1.7-.7.4-1.5l18.2-8q1.6-.6 1.2.6Z",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-8h.01",
  close: "M6 6l12 12M18 6 6 18", check: "m4 12 5 5L20 6",
  stock: "m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10m-5-17.2 9 5",
  price: "M3 3h9l10 10-9 9L3 12zM9 7.5A1.5 1.5 0 1 1 6 7.5a1.5 1.5 0 1 1 3 0Z",
  margin: "m2 6 7 7 4-4 9 9m-7 0h7v-7",
  held: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 9v6m4-6v6",
};

function svg(key) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${key === 'send' ? 'currentColor' : 'none'}"
    stroke="currentColor" stroke-width="${key === 'send' ? 0 : 1.8}" stroke-linecap="round"
    stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
}
const icon = key => `<i>${svg(key)}</i>`;
document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = svg(el.dataset.icon); });

const colors = {
  графит: "#586470", серый: "#a6aaae", молочный: "#e5daca", белый: "#faf9f5",
  чёрный: "#33373b", шалфей: "#94ada5", бежевый: "#d8c6b3", терракота: "#bf7153",
  песочный: "#d6b591", бордо: "#893b4b", оливковый: "#8a9267", голубой: "#99bcd6",
};

// Local product illustrations. Silhouettes and seam lines share a 48-unit grid.
const sleeve = "M18 7 9 11 3 33l6 2 6-14-1 20h20l-1-20 6 14 6-2-6-22-9-4q-6 7-12 0Z";
const linen = "M6 13 30 6l12 6v22L18 42 6 35Z";
const folds = "M6 13l12 7 24-8M18 20v22M6 20l12 7 24-8M6 27l12 7 24-8";
const designs = {
  Худи: [sleeve+" M17 9Q13 3 24 3T31 9l-7 6Z", "M24 15v26M19 11v11m10-11v11M14 35l6-8h8l6 8M14 38h20"],
  Футболка: ["M17 6 9 10 2 20l8 5 4-6-1 22h22l-1-22 4 6 8-5-7-10-8-4q-7 7-14 0Z","M17 6q7 13 14 0M14 38h20M10 10l4 9m24-9-4 9"],
  Брюки: ["M12 5h24l3 38H27l-3-27-3 27H9Z","M12 9h24M24 9v7m-12 1 6-7m18 7-6-7M10 40h11m6 0h11"],
  Рубашка: [sleeve,"M24 12v29M18 7l1 10 5-5 5 5 1-10M27 21h5v5h-5z"],
  Свитер: [sleeve+" M18 9V3h12v6l-6 3Z","M14 37h20M16 17h16m-16 4h16m-16 4h16m-16 4h16M18 6h12"],
  Лонгслив: [sleeve,"M17 7q7 13 14 0M14 38h20M16 17l-2 22m18-22 2 22"],
  Плед: [linen,folds+" M10 15l24-7m-20 9 24-7M21 21l18-6M21 28l18-6"],
  Комплект: [linen,folds+" M12 14l22-6M18 8l12 8M11 11l13 7"],
  Подушка: ["M5 9Q24 14 43 9q-5 14 0 30-19-5-38 0 5-15 0-30Z","M8 13q16 4 32 0M8 35q16-4 32 0"],
  Чехол: ["M8 7q16 4 32 0-3 17 0 34-16-3-32 0 3-17 0-34Z","M11 11l26 26m0-26L11 37"],
  Набор: ["M6 12q-4 6 0 11-4 6 0 11h34q5-6 0-11 5-6 0-11Z","M6 23h34M11 12v22m3-22v22M7 20h32M7 31h32"],
  Шторы: ["M6 7h36v34H30l-6-28-6 28H6Z","M10 7v34m4-34v34m4-34-1 34M38 7v34M34 7v34M30 7l1 34"],
  Фартук: ["M16 11h16q-1 12 6 13v18H10V24q7 0 6-13Z","M18 11q6-17 12 0M10 24h28M17 28h14v9H17Z"],
};
function thumb(row) {
  const [shape, detail] = designs[row.name.split(" ")[0]] || designs.Комплект;
  return `<span class="thumb" aria-hidden="true"><svg viewBox="0 0 48 48" stroke="#313941" stroke-opacity=".28" stroke-linejoin="round">
    <path d="${shape}" fill="${colors[row.color] || '#ced8db'}" fill-rule="nonzero"/>
    <path d="${detail}" fill="none" stroke-width="1.2"/><path d="${detail}" fill="none" stroke="#fff" transform="translate(.7 .7)" stroke-opacity=".34"/>
  </svg></span>`;
}

const escape = text => String(text ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const num = (n, decimals = 0) => n.toLocaleString("ru-RU", {minimumFractionDigits: decimals, maximumFractionDigits: 2});
const money = n => num(n, 2) + " ₽";
const date = value => new Date(value).toLocaleDateString("ru-RU", {day:"numeric", month:"long", year:"numeric", timeZone:"Europe/Moscow"});
const time = value => new Date(value).toLocaleTimeString("ru-RU", {hour:"2-digit", minute:"2-digit", timeZone:"Europe/Moscow"});
const titles = {stock:"Риск дефицита", margin:"Просадка маржи", price:"Демпинг", held:"На паузе"};
const badges = {stock:"Дефицит", margin:"Маржа", price:"Демпинг", held:"На паузе", ok:"В норме"};
const pageSize = 8;
let report, filtered, market = "", page = 1;

function metrics() {
  const {rules, counts, rows} = report;
  const labels = {
    stock: `Запас менее ${rules.days} дней`, margin: `Снижение от ${rules.drop_pp} п. п.`,
    price: `Дешевле на ${rules.discount_pct}% и более`, held: "Нет полных данных",
  };
  $("#metrics").innerHTML = Object.keys(titles).map(key => `
    <button class="metric ${key}" data-issue="${key}" aria-pressed="false" aria-controls="items">
      <span class="metric-label">${icon(key)}${titles[key]}${icon("arrow")}</span>
      <span class="value"><b>${counts[key]}</b> ${labels[key]}</span>
      <span class="ticks" aria-hidden="true">${rows.map((_, i) => `<span class="${i < counts[key] ? 'hit' : ''}"></span>`).join("")}</span>
    </button>`).join("");
  $("#update").innerHTML = `${icon("clock")} Обновлено ${date(report.as_of)} в ${time(report.as_of)} МСК
    ${counts.held ? '<button data-issue="held">Отчёт неполный</button>' : 'Отчёт полный'}`;
  document.querySelectorAll("[data-issue]").forEach(button => button.onclick = () => {
    const key = button.dataset.issue;
    $("#issue").value = $("#issue").value === key ? "" : key;
    render();
  });
}

function product(row, detail = false) {
  const name = escape(row.name), sku = escape(row.sku);
  return `${thumb(row)}<span>${detail ? `<h2 id="product-name">${name}</h2>` : `<span class="name">${name}</span>`}
    <span class="meta"><span class="market ${row.market === 'WB' ? 'wb' : ''}">${escape(row.market)}</span>
      ${sku} · ${escape(row.size)}${detail ? ` · ${escape(row.color)}` : ""}</span></span>`;
}

function stats(row) {
  if (row.reason) return `<span class="hold-reason">${escape(row.reason)}. Пересчёт приостановлен.</span>`;
  const cell = (label, value, note, key) => `<span class="stat"><span class="mobile">${label}</span>${value}
    <span class="minor ${row.issues.includes(key) ? key+" flagged" : ""}">${note}</span></span>`;
  const delta = row.drop_pp;
  return cell("Остаток", num(row.stock)+" шт.", row.days === null ? "Нет продаж" : num(row.days)+" дн.", "stock") +
    cell("Маржа", num(row.margin_pct)+"%", (delta > 0 ? "−" : delta < 0 ? "+" : "")+num(Math.abs(delta))+" п. п.", "margin") +
    cell("Цена / рынок", num(row.price)+" ₽", `${row.discount_pct > 0 ? "↓" : row.discount_pct < 0 ? "↑" : "="} ${num(row.competitor_price)} ₽`, "price");
}
function item(row) {
  const issues = row.issues.length ? row.issues : ["ok"];
  return `<button class="row row-grid" data-sku="${row.sku}" aria-haspopup="dialog">
    <span class="product">${product(row)}</span>${stats(row)}
    <span class="indicators">${issues.map(key => `<span class="status ${key}">${badges[key]}</span>`).join("")}</span>
    ${icon("arrow")}</button>`;
}

function compare(a, b) {
  const sort = $("#order").value;
  if (sort === "name") return a.name.localeCompare(b.name, "ru");
  if (sort === "priority") {
    const priority = r => {
      const first = report.actions.findIndex(a => a.sku === r.sku);
      if (first >= 0) return first;
      if (r.reason) return 300;
      if (r.issues.includes("stock")) return 10 + r.days;
      if (r.issues.includes("margin")) return 150 - r.drop_pp;
      if (r.issues.includes("price")) return 250 - r.discount_pct;
      return 400;
    };
    return priority(a) - priority(b);
  }
  if (a[sort] == null || b[sort] == null) return Number(a[sort] == null) - Number(b[sort] == null);
  return (a[sort] - b[sort]) * (sort === "discount_pct" ? -1 : 1);
}

function render(number = 1) {
  const query = $("#query").value.trim().toLowerCase();
  const issue = $("#issue").value;
  document.querySelectorAll("[data-market]").forEach(el => el.setAttribute("aria-pressed", el.dataset.market === market));
  document.querySelectorAll(".metric").forEach(el => el.setAttribute("aria-pressed", el.dataset.issue === issue));
  filtered = report.rows.filter(r => (!market || r.market === market)
    && (!issue || (issue === "ok" ? !r.issues.length : r.issues.includes(issue)))
    && [r.name,r.sku,r.color,r.size].join(" ").toLowerCase().includes(query)).sort(compare);
  const total = filtered.length;
  const pages = Math.ceil(total / pageSize);
  page = number;
  const start = (page - 1) * pageSize;
  $("#items").innerHTML = filtered.slice(start, start + pageSize).map(item).join("");
  $("#count").textContent = total;
  $("#range").textContent = `${start + 1}–${Math.min(start + pageSize, total)} из ${total}`;
  $("#page").textContent = `${page} из ${pages}`;
  $("#prev").disabled = page === 1;
  $("#next").disabled = page >= pages;
  $("#export").disabled = !total;
  $(".pagination").hidden = !total;
  $("#empty").hidden = !!total;
}

const dialog = $("#detail");
function openDetail(button) {
  const r = report.rows.find(row => row.sku === button.dataset.sku);
  const rec = (key, title, text) => `<div class="reason ${key}"><b>${title}</b>${text}</div>`;
  const pair = (key, value, total = "") => `<div class="pair ${total}"><dt>${key}</dt><dd>${value}</dd></div>`;
  let body = `<div class="product">${product(r, true)}</div>`;
  if (r.reason) {
    body += rec("held", "Пересчёт приостановлен", `${escape(r.reason)}. Запросите полный отчёт за текущую дату. До его получения прогноз и экономика скрыты.`);
  } else {
    const {rules} = report;
    const reasons = {
      stock: ["Запланировать поставку", `При темпе ${num(r.sales_per_day)} шт. в день остатка хватит на ${num(r.days)} дн. Порог пополнения составляет ${rules.days} дней.`],
      price: ["Проверить цену", `Конкурент дешевле на ${num(r.discount_pct)}% при пороге ${rules.discount_pct}%. Сверьте комплектацию и условия акции перед скидкой.`],
      margin: ["Проверить рекламу", `Маржа упала с ${num(r.previous_margin_pct)}% до ${num(r.margin_pct)}% за неделю. Порог снижения составляет ${rules.drop_pp} п. п. Проверьте окупаемость рекламы до паузы.`],
    };
    body += r.issues.length ? r.issues.map(key => rec(key, ...reasons[key])).join("")
      : rec("ok", "В норме", r.days === null ? "Продаж за неделю нет. Прогноз срока запаса недоступен." : "Все показатели в пределах заданных порогов.");
    body += `<h3>Экономика одной продажи</h3><dl>
      ${pair("Цена продажи", money(r.price))}
      ${[["Себестоимость",r.cost],["Комиссия",r.commission],["Логистика",r.logistics],["Реклама",r.ads]]
        .map(([k,v]) => pair(k, "−"+money(v))).join("")}
      ${pair("Прибыль", money(r.profit), "total")}
      ${pair("Маржа", num(r.margin_pct,2)+"%")}
      ${pair("Маржа неделю назад", num(r.previous_margin_pct,2)+"%")}
      </dl><h3>Остатки и цены</h3><dl>
      ${pair("На складе", num(r.stock)+" шт.")}
      ${pair("Продажи за 7 дней", num(r.sales_per_day)+" шт./день")}
      ${pair("Запаса хватит", r.days === null ? "Нет продаж" : num(r.days)+" дн.")}
      ${pair("Цена конкурента", money(r.competitor_price))}</dl>`;
  }
  $("#detail-body").innerHTML = body + `<div class="source">Демо-данные · ${r.market} · ${r.as_of ? date(r.as_of)+" в "+time(r.as_of)+" МСК" : "Нет даты"}<br>
    Источник: <a href="data/wb-ozon-sku.json">wb-ozon-sku.json</a> · ${r.sku}</div>`;
  dialog.onclose = () => button.focus({preventScroll:true});
  dialog.showModal();
  dialog.scrollTop = 0;
}
$("#close").onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };

const replay = $("#replay");
const video = $("#replay video");
let openedByLink = false;
function openReplay() {
  openedByLink = location.hash === "#replay";
  if (!video.poster) video.poster = "replay.webp";
  if (!replay.open) replay.showModal();
}
$("#watch").onclick = openReplay;
replay.onclick = event => { if (event.target === replay) replay.close(); };
replay.onclose = () => {
  if (replay.open) return;
  video.pause();
  if (openedByLink && location.hash === "#replay") history.replaceState(null, "", location.pathname + location.search);
};
function syncReplay() {
  if (location.hash === "#replay") openReplay();
  else if (replay.open) replay.close();
}
window.addEventListener("hashchange", syncReplay);
syncReplay();
document.addEventListener("click", event => {
  const opener = event.target.closest("[data-sku]");
  if (opener) openDetail(opener);
});

function downloadCSV() {
  const fields = {
    market:"Площадка", sku:"Артикул", name:"Товар", color:"Цвет", size:"Размер",
    stock:"Остаток", sales_per_day:"Продаж в день", days:"Дней запаса", price:"Цена",
    competitor_price:"Конкурент", discount_pct:"Разница цен (%)", cost:"Себестоимость",
    commission:"Комиссия", logistics:"Логистика", ads:"Реклама", profit:"Прибыль",
    margin_pct:"Маржа (%)", previous_margin_pct:"Маржа неделю назад (%)", drop_pp:"Снижение (п. п.)",
  };
  const cell = value => `"${String(value ?? "").replaceAll('"','""')}"`;
  const data = [["Источник", ...Object.values(fields), "Статус", "Причина", "Дата"],
    ...filtered.map(row => ["Демо-данные", ...Object.keys(fields).map(k => typeof row[k] === "number" ?
      String(row[k]).replace(".", ",") : row[k]),
      row.issues.map(key => titles[key]).join(", ") || "В норме", row.reason, row.as_of])];
  const csv = data.map(fields => fields.map(cell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], {type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.download = "wb-ozon-demo.csv";
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function preview() {
  const {as_of, counts, rows, actions} = report;
  const labels = {
    stock: ["Запланировать поставку", "Поставка запланирована", "stock"],
    price: ["Проверить цену", "Проверка цены назначена", "price"],
    margin: ["Поставить рекламу на паузу", "Реклама на паузе", "held"],
  };
  const comment = "Сначала проверьте срок ближайшей поставки. Перед скидкой сравните маржу с прошлой неделей.";
  $("#message").innerHTML = `<time>${time(as_of)}</time><h3>WB и Ozon · Демо-данные</h3>
    <p>Проверено ${rows.length-counts.held} из ${rows.length} SKU</p>
    <div class="picks">${actions.map(a => {
      const row = rows.find(r => r.sku === a.sku);
      return `<button class="pick ${a.issue}" aria-haspopup="dialog" data-sku="${a.sku}">
        <b>${escape(row.name)} <small>· ${a.sku}</small></b><span>${escape(a.detail)}</span></button>`;
    }).join("")}</div>
    ${counts.held ? `<p>Пересчёт приостановлен для ${counts.held} SKU. Ждём полную выгрузку.</p>` : ""}
    <p class="comment"><b>Пример AI-комментария</b>${comment}</p>`;
  const feedback = $("#simulation");
  $("#actions").innerHTML = actions.map(a => {
    const [label,,symbol] = labels[a.issue];
    return `<button class="actions-row" data-action="${a.issue}" aria-pressed="false" title="${a.sku}">${icon(symbol)}${label}</button>`;
  }).join("");
  document.querySelectorAll("[data-action]").forEach(button => button.onclick = () => {
    const issue = button.dataset.action;
    const [label, done, symbol] = labels[issue];
    const sku = actions.find(a => a.issue === issue).sku;
    const checked = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", checked);
    button.innerHTML = checked ? icon("check")+done : icon(symbol)+label;
    feedback.textContent = `Симуляция · ${sku}. ${checked ? done+". Нажмите ещё раз для отмены." : "Действие отменено."}`;
  });
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(report.telegram+"\nПример AI-комментария. "+comment);
      feedback.textContent = "Сводка с демо-данными скопирована.";
    } catch {
      feedback.textContent = "Браузер запретил копирование. Выделите текст сводки вручную.";
    }
  };
}

function changePage(step) {
  render(page + step);
  $(".inventory").scrollIntoView({block:"start"});
  $(".row").focus({preventScroll:true});
}
async function start() {
  const response = await fetch("data/report.json");
  if (!response.ok) throw new Error("Missing demo snapshot");
  report = await response.json();
  if (!report.demo) throw new Error("Expected demo data");
  metrics();
  preview();
  render();
  $("#query").oninput = $("#order").onchange = $("#issue").onchange = () => render();
  document.querySelectorAll("[data-market]").forEach(button => button.onclick = () => {
    market = button.dataset.market;
    render();
  });
  $("#prev").onclick = () => changePage(-1);
  $("#next").onclick = () => changePage(1);
  $("#export").onclick = downloadCSV;
  $("#reset").onclick = () => {
    market = $("#query").value = $("#issue").value = "";
    render();
    $("#query").focus();
  };
  $("#report").hidden = false;
}
start().catch(() => {
  $("#update").textContent = "Демо-данные недоступны. Обновите страницу или скачайте исходный CSV.";
});
