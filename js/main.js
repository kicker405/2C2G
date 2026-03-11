/**
 * main.js — Точка входа приложения
 * Содержит: глобальное состояние (AppState),
 *           инициализацию компонентов,
 *           живой счётчик, scroll-observer
 */

// ── Глобальное состояние ──────────────────────────────────────
const AppState = (() => {
  let _file      = null;   // текущий File
  let _result    = null;   // ответ от API (или null)
  let _aiDone    = false;  // завершён ли AI-запрос

  return {
    setFile(file) {
      _file   = file;
      _result = null;
      _aiDone = false;
    },

    getFile()   { return _file;   },
    getResult() { return _result; },
    isAiDone()  { return _aiDone; },
    isImage()   { return _file && _file.type.startsWith('image/'); },

    setAiDone(result) {
      _result = result;
      _aiDone = true;
    },

    reset() {
      _file   = null;
      _result = null;
      _aiDone = false;
    },
  };
})();

// ── Запуск полного анализа ────────────────────────────────────
function startAnalysis() {
  const file = AppState.getFile();
  if (!file) return;

  // Запускаем AI-запрос параллельно с анимацией
  ApiComponent.run(file);

  // Запускаем анимацию; по завершении показываем результат
  ScannerComponent.start(() => ResultComponent.show());
}

// ── Инициализация после загрузки DOM ────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Инициализируем компонент загрузки
  UploadComponent.init();

  // ── Живой счётчик ─────────────────────────────────────────
  setInterval(() => {
    const el = document.getElementById('statChecked');
    if (Math.random() > 0.65) {
      const cur = parseInt(el.textContent.replace(/,/g, ''), 10);
      el.textContent = (cur + Math.floor(Math.random() * 3 + 1)).toLocaleString('en-US');
    }
  }, 3500);

  // ── Scroll-reveal для секции "Как работает" ───────────────
  const observer = new IntersectionObserver(
    (entries) => entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    }),
    { threshold: 0.1 }
  );
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
});
