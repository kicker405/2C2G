/**
 * scanner.js — Компонент анимации сканирования
 * Отвечает за: прогресс-бар, смену шагов, ожидание AI-ответа
 */

const ScannerComponent = (() => {
  // ── DOM-ссылки ───────────────────────────────────────────
  const scanningEl = document.getElementById('scanning');
  const scanBar    = document.getElementById('scanBar');
  const scanStatus = document.getElementById('scanStatus');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const resultCard = document.getElementById('resultCard');

  const STEP_IDS = ['step1', 'step2', 'step3', 'step4'];
  const STATUSES = [
    'АНАЛИЗ МЕТАДАННЫХ И ПИКСЕЛЕЙ...',
    'ПОИСК GAN-АРТЕФАКТОВ...',
    'КЛАССИФИКАЦИЯ НЕЙРОСЕТЬЮ...',
    'ФОРМИРОВАНИЕ ВЕРДИКТА...',
  ];

  // ── Сброс шагов ─────────────────────────────────────────
  function resetSteps() {
    STEP_IDS.forEach(id => {
      document.getElementById(id).className = 'scan-step';
    });
  }

  // ── Запуск анимации прогресс-бара ────────────────────────
  function start(onComplete) {
    analyzeBtn.style.display  = 'none';
    scanningEl.style.display  = 'block';
    resultCard.style.display  = 'none';

    scanBar.style.width = '0%';
    scanStatus.textContent = STATUSES[0];
    resetSteps();

    let progress = 0;
    let stepIdx  = 0;
    const isImage = AppState.isImage();

    const interval = setInterval(() => {
      // Притормаживаем у 88%, пока не придёт ответ API (только для картинок)
      const cap = (isImage && !AppState.isAiDone()) ? 88 : 100;

      progress += Math.random() * 10 + 2;
      if (progress > cap) progress = cap;
      scanBar.style.width = progress + '%';

      // Обновляем активный шаг
      const newStep = Math.min(Math.floor(progress / 25), 3);
      if (newStep !== stepIdx && newStep < 4) {
        document.getElementById(STEP_IDS[stepIdx]).className = 'scan-step done';
        stepIdx = newStep;
        document.getElementById(STEP_IDS[stepIdx]).className = 'scan-step active';
        scanStatus.textContent = STATUSES[stepIdx];
      }

      // Если AI уже ответил и мы застряли у 88 — дожимаем до 100
      if (AppState.isAiDone() && progress >= 88) {
        progress = 100;
      }

      if (progress >= 100) {
        clearInterval(interval);
        STEP_IDS.forEach(id => {
          document.getElementById(id).className = 'scan-step done';
        });
        setTimeout(() => {
          scanningEl.style.display = 'none';
          onComplete();
        }, 400);
      }
    }, 150);
  }

  return { start };
})();
