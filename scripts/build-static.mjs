/**
 * Сборка лендинга в статический экспорт для shared-хостинга с PHP.
 *
 * Что делает:
 *   1. Временно переносит src/app/api → src/app/_api_standby (в экспорте
 *      POST-роуты запрещены — чат на хостинге обслуживает chat.php);
 *   2. Запускает `next build` с EXPORT_MODE=1 (output: "export", out/);
 *   3. Возвращает API-роуты на место;
 *   4. Копирует deploy/ (chat.php, .htaccess, config.example.php) в out/.
 *
 * Результат — папка out/ готова к загрузке на хостинг.
 * Запуск: `npm run build:static`
 */
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const standbyDir = path.join(root, "src", "app", "_api_standby");
const deployDir = path.join(root, "deploy");
const outDir = path.join(root, "out");

function restoreApi() {
  if (existsSync(standbyDir)) {
    renameSync(standbyDir, apiDir);
    console.log("✓ API-роуты возвращены на место");
  }
}

/* Чистим предыдущий экспорт */
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });

/* 1. Убираем API-роуты на время сборки */
if (existsSync(apiDir)) {
  renameSync(apiDir, standbyDir);
  console.log("✓ API-роуты временно убраны (чат обслужит chat.php)");
}

try {
  /* 2. Статический экспорт */
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, EXPORT_MODE: "1" },
  });
} finally {
  /* 3. Возвращаем API-роуты при любом исходе сборки */
  restoreApi();
}

/* 4. Файлы для PHP-хостинга */
if (existsSync(deployDir)) {
  cpSync(deployDir, outDir, { recursive: true });
  console.log("✓ deploy/ (chat.php, .htaccess, README-DEPLOY.txt) скопирован в out/");
}

/* 5. Мини-приложение MAX в out/maxapp/
   Стили и скрипт вшиваются в index.html — приложение остаётся работоспособным,
   даже если внешний CSS/JS не загрузился (была такая проблема в webview MAX). */
const maxappDir = path.join(root, "maxapp");
if (existsSync(maxappDir)) {
  const outMaxapp = path.join(outDir, "maxapp");
  mkdirSync(outMaxapp, { recursive: true });

  const maxappFiles = [
    "chat.php",
    "api.php",
    "logo.png",
    "max-logo.svg",
    "rating-yandex.svg",
    "rating-google-maps.svg",
    "rating-2gis.svg",
    ".htaccess",
    "README-MAX-DEPLOY.txt",
  ];
  for (const file of maxappFiles) {
    const src = path.join(maxappDir, file);
    if (existsSync(src)) cpSync(src, path.join(outMaxapp, file));
  }

  const css = readFileSync(path.join(maxappDir, "styles.css"), "utf8");
  const js = readFileSync(path.join(maxappDir, "app.js"), "utf8");
  let html = readFileSync(path.join(maxappDir, "index.html"), "utf8");

  if (!html.includes('<link rel="stylesheet" href="styles.css">') ||
      !html.includes('<script src="app.js"></script>')) {
    throw new Error("maxapp/index.html: не найдены теги подключения styles.css / app.js");
  }
  /* Реплейсмент через функцию: строка-замена интерпретировала бы
     «$$» в коде как спец-последовательность и ломала JS (превращала
     «var $$» в «var $») — из-за этого скрипт падал на старте. */
  html = html.replace('<link rel="stylesheet" href="styles.css">', () => "<style>\n" + css + "\n</style>");
  html = html.replace('<script src="app.js"></script>', () => "<script>\n" + js + "\n</script>");
  writeFileSync(path.join(outMaxapp, "index.html"), html);

  console.log("✓ out/maxapp/: мини-приложение собрано (styles и js вшиты в index.html)");
}

/* 6. config.php из шаблона — на хостинге вписать пароль БД и ключ ИИ */
const configExample = path.join(root, "public", "config.example.php");
if (existsSync(configExample)) {
  cpSync(configExample, path.join(outDir, "config.php"));
  console.log("✓ config.php создан из config.example.php — заполните пароль БД и ключ ИИ на хостинге");
}

console.log("\nГотово: out/ — загрузите содержимое на хостинг.");
console.log("Не забудьте создать config.php из config.example.php и вписать ключ ИИ.");
