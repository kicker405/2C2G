/**
 * api.js — Компонент взаимодействия с Anthropic API
 * Отвечает за: кодирование файла в base64, запрос к API,
 *              парсинг JSON-ответа, fallback при ошибке
 */

const ApiComponent = (() => {
  const API_URL = 'https://api.anthropic.com/v1/messages';
  const MODEL   = 'claude-sonnet-4-20250514';

  const PROMPT = `You are an expert AI content detector. Analyze this image carefully and determine if it was AI-generated or taken by a real person/camera.

Respond ONLY with a valid JSON object, no markdown, no backticks, no extra text:
{
  "verdict": "AI" or "REAL" or "MIXED",
  "confidence": <integer 0-100>,
  "metrics": [
    {"label": "Текстурные артефакты",   "value": <0-100>, "color": "#ff3cac"},
    {"label": "Согласованность частот", "value": <0-100>, "color": "#00e5ff"},
    {"label": "Анатомическая точность", "value": <0-100>, "color": "#ffd600"},
    {"label": "Шум-паттерн",            "value": <0-100>, "color": "#39ff14"}
  ],
  "tags": [
    {"text": "<короткое наблюдение на русском>", "type": "negative" | "positive" | "neutral"}
  ],
  "summary": "<одно предложение на русском>"
}

Rules:
- verdict "AI"    if AI-generated, confidence >= 65%
- verdict "REAL"  if real camera photo, confidence >= 65%
- verdict "MIXED" if uncertain or digitally edited
- 3–5 tags with specific findings
- metrics must reflect actual visual analysis`;

  // ── Конвертация File → base64 ────────────────────────────
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload  = () => resolve(reader.result.split(',')[1]);
      reader.onerror = () => reject(new Error('Ошибка чтения файла'));
      reader.readAsDataURL(file);
    });
  }

  // ── Основной запрос к API ────────────────────────────────
  async function analyze(file) {
    const base64    = await fileToBase64(file);
    const mediaType = file.type;

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:      MODEL,
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: [
            {
              type:   'image',
              source: { type: 'base64', media_type: mediaType, data: base64 },
            },
            { type: 'text', text: PROMPT },
          ],
        }],
      }),
    });

    const data    = await response.json();
    const rawText = (data.content || []).map(i => i.text || '').join('');
    const clean   = rawText.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  }

  // ── Запуск анализа (публичный метод) ────────────────────
  async function run(file) {
    if (!file || !file.type.startsWith('image/')) {
      AppState.setAiDone(null);
      return;
    }

    try {
      const result = await analyze(file);
      AppState.setAiDone(result);
    } catch (err) {
      console.warn('API error, используем fallback:', err);
      AppState.setAiDone(null);
    }
  }

  return { run };
})();
