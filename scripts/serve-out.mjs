/**
 * Мини-сервер для локального просмотра статического экспорта (папка out/).
 * Повторяет размещение на GitHub Pages: сайт отдаётся из подпапки /fairyglitchjs.
 *
 * Запуск:  npm run preview
 * Порт:    PORT=3123
 * Подпапка: BASE_PATH=/fairyglitchjs  (пустая строка — сайт в корне)
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "out",
);
const port = Number(process.env.PORT ?? 3123);
const rawBase = (process.env.BASE_PATH ?? "/fairyglitchjs")
  .trim()
  .replace(/\/+$/, "");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "content-type": "text/plain; charset=utf-8", ...headers });
  res.end(body);
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "content-type": mimeTypes[ext] ?? "application/octet-stream",
    "cache-control": "no-cache",
  });
  createReadStream(filePath).pipe(res);
}

createServer((req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);

    if (rawBase) {
      if (pathname === rawBase) {
        send(res, 301, "Moved Permanently", { location: `${rawBase}/${url.search}` });
        return;
      }
      if (!pathname.startsWith(`${rawBase}/`)) {
        send(res, 404, `Not found. Сайт доступен по адресу http://localhost:${port}${rawBase}/`);
        return;
      }
      pathname = pathname.slice(rawBase.length) || "/";
    }

    const relative = pathname.replace(/^\/+/, "");
    let filePath = path.resolve(root, relative);
    if (!filePath.startsWith(root)) {
      send(res, 403, "Forbidden");
      return;
    }

    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      const indexFile = path.join(filePath, "index.html");
      if (!existsSync(indexFile)) {
        const target = `${url.pathname.replace(/\/+$/, "")}/${url.search}`;
        send(res, 301, "Moved Permanently", { location: target });
        return;
      }
      filePath = indexFile;
    } else if (!existsSync(filePath)) {
      // Красивый адрес без слэша: /music → /music/
      const dirWithIndex = path.join(filePath, "index.html");
      if (existsSync(dirWithIndex)) {
        send(res, 301, "Moved Permanently", {
          location: `${url.pathname.replace(/\/+$/, "")}/${url.search}`,
        });
        return;
      }
      const notFound = path.join(root, "404.html");
      if (existsSync(notFound)) {
        res.writeHead(404, { "content-type": mimeTypes[".html"] });
        createReadStream(notFound).pipe(res);
        return;
      }
      send(res, 404, "Not found");
      return;
    }

    sendFile(res, filePath);
  } catch {
    send(res, 500, "Internal server error");
  }
}).listen(port, () => {
  console.log(`Static preview: http://localhost:${port}${rawBase}/ (root: ${root})`);
});
