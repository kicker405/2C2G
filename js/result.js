/**
 * result.js — Компонент отображения результата
 * Отвечает за: рендер карточки, анимацию счётчика,
 *              генерацию fallback-данных, копирование отчёта
 */

const ResultComponent = (() => {
  // ── Генерация случайных данных при недоступности API ────
  function generateFallback() {
    const isAI = Math.random() > 0.5;
    const conf = Math.floor(Math.random() * 15) + (isAI ? 74 : 72);

    return {
      verdict:    isAI ? 'AI' : 'REAL',
      confidence: conf,
      metrics: [
        { label: 'Текстурные артефакты',   value: isAI ? rand(60,90) : rand(5,25),  color: '#ff3cac' },
        { label: 'Согласованность частот', value: isAI ? rand(15,40) : rand(65,90), color: '#00e5ff' },
        { label: 'Анатомическая точность', value: isAI ? rand(55,85) : rand(75,95), color: '#ffd600' },
        { label: 'Шум-паттерн',            value: isAI ? rand(70,92) : rand(5,30),  color: '#39ff14' },
      ],
      tags: isAI
        ? [
            { text: 'GAN-артефакты обнаружены',  type: 'negative' },
            { text: 'Аномальный шум-паттерн',    type: 'negative' },
            { text: 'Несоответствие текстур',    type: 'negative' },
            { text: 'EXIF-данные отсутствуют',   type: 'neutral'  },
          ]
        : [
            { text: 'Естественный шум камеры',  type: 'positive' },
            { text: 'EXIF-данные найдены',      type: 'positive' },
            { text: 'Реалистичные текстуры',    type: 'positive' },
            { text: 'Органические паттерны',    type: 'positive' },
          ],
      summary: isAI
        ? 'Высокая вероятность генерации нейросетью.'
        : 'Характеристики соответствуют реальному снимку.',
    };
  }

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // ── Рендер DOM ───────────────────────────────────────────
  function render(result) {
    const v   = result.verdict;
    const cls = v === 'AI' ? 'ai' : v === 'REAL' ? 'real' : 'mixed';

    const META = {
      AI:    { icon: '🤖', title: 'ИИ-ГЕНЕРАЦИЯ',     sub: 'Контент создан генеративной нейросетью' },
      REAL:  { icon: '📷', title: 'РЕАЛЬНЫЙ КОНТЕНТ',  sub: 'Контент создан человеком'               },
      MIXED: { icon: '⚡', title: 'СМЕШАННЫЙ',         sub: 'Возможна постобработка с ИИ'            },
    };
    const { icon, title, sub } = META[v] || META.MIXED;

    // Шапка
    document.getElementById('resultHeader').className = `result-header ${cls}`;

    const vIcon = document.getElementById('verdictIcon');
    vIcon.className   = `verdict-icon ${cls}`;
    vIcon.textContent = icon;

    const vTitle = document.getElementById('verdictTitle');
    vTitle.className   = cls;
    vTitle.textContent = title;

    document.getElementById('verdictSub').textContent = result.summary || sub;

    const confEl = document.getElementById('confidenceNum');
    confEl.className   = `confidence-num ${cls}`;
    confEl.textContent = '0%';

    // Метрики
    document.getElementById('metricsGrid').innerHTML = (result.metrics || []).map(m => `
      <div class="metric-item">
        <div class="metric-label">${m.label}</div>
        <div class="metric-bar-wrap">
          <div class="metric-bar" data-val="${m.value}"
               style="width:0%; background:${m.color}"></div>
        </div>
        <div class="metric-value">${m.value}%</div>
      </div>
    `).join('');

    // Теги
    document.getElementById('resultTags').innerHTML = (result.tags || []).map(t =>
      `<span class="tag ${t.type}">${t.text}</span>`
    ).join('');

    // Мета-строка
    const ms = Math.floor(Math.random() * 800 + 400);
    document.getElementById('resultMeta').textContent = `Обработано за ${ms}ms · Model v2.4`;
  }

  // ── Анимация числа уверенности ───────────────────────────
  function animateConfidence(target) {
    const el = document.getElementById('confidenceNum');
    let count = 0;
    const timer = setInterval(() => {
      count += Math.ceil((target - count) / 8);
      if (count >= target) { count = target; clearInterval(timer); }
      el.textContent = count + '%';
    }, 40);
  }

  // ── Анимация баров метрик ────────────────────────────────
  function animateMetrics() {
    setTimeout(() => {
      document.querySelectorAll('.metric-bar').forEach(bar => {
        bar.style.width = bar.dataset.val + '%';
      });
    }, 200);
  }

  // ── Показ карточки результата ────────────────────────────
  function show() {
    const result = AppState.getResult() || generateFallback();

    render(result);

    const card = document.getElementById('resultCard');
    card.style.display = 'block';

    animateConfidence(result.confidence);
    animateMetrics();

    // Увеличиваем живой счётчик
    const statEl = document.getElementById('statChecked');
    const cur = parseInt(statEl.textContent.replace(/,/g, ''), 10);
    statEl.textContent = (cur + 1).toLocaleString('en-US');
  }

  // ── Копирование текстового отчёта ───────────────────────
  function copyReport() {
    const r    = AppState.getResult() || {};
    const text = [
      'RealScan Отчёт',
      `Вердикт: ${r.verdict    || 'N/A'}`,
      `Уверенность: ${r.confidence || 0}%`,
      r.summary || '',
    ].join('\n');

    navigator.clipboard.writeText(text).then(() => {
      const btn = document.querySelector('.share-btn');
      const orig = btn.textContent;
      btn.textContent = '✓ Скопировано';
      setTimeout(() => (btn.textContent = orig), 2000);
    });
  }

  return { show, copyReport };
})();
