/**
 * upload.js — Компонент загрузки файлов
 * Отвечает за: drag & drop, выбор файла, превью, сброс состояния
 */

const UploadComponent = (() => {
  // ── DOM-ссылки ───────────────────────────────────────────
  const dropZone   = document.getElementById('dropZone');
  const fileInput  = document.getElementById('fileInput');
  const previewArea = document.getElementById('previewArea');
  const previewImg = document.getElementById('previewImg');
  const previewVid = document.getElementById('previewVid');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const fileNameEl = document.getElementById('fileName');

  // ── Состояние ────────────────────────────────────────────
  let currentFile = null;

  // ── Вспомогательные функции ──────────────────────────────
  function formatSize(bytes) {
    if (bytes < 1024)        return bytes + ' B';
    if (bytes < 1048576)     return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  // ── Обработка выбранного файла ───────────────────────────
  function handleFile(file) {
    currentFile = file;

    // Передаём в глобальное состояние приложения
    AppState.setFile(file);

    fileNameEl.textContent = file.name + ' · ' + formatSize(file.size);
    const url = URL.createObjectURL(file);

    if (file.type.startsWith('image/')) {
      previewImg.src = url;
      previewImg.style.display = 'block';
      previewVid.style.display = 'none';
    } else {
      previewVid.src = url;
      previewVid.style.display = 'block';
      previewImg.style.display = 'none';
    }

    previewArea.style.display  = 'block';
    analyzeBtn.style.display   = 'block';

    // Скрываем предыдущий результат
    document.getElementById('resultCard').style.display = 'none';
    document.getElementById('scanning').style.display   = 'none';
  }

  // ── Сброс всего состояния ────────────────────────────────
  function reset() {
    currentFile = null;
    AppState.reset();

    previewImg.src = '';
    previewVid.src = '';
    previewImg.style.display  = 'none';
    previewVid.style.display  = 'none';
    previewArea.style.display = 'none';
    analyzeBtn.style.display  = 'none';

    document.getElementById('scanning').style.display   = 'none';
    document.getElementById('resultCard').style.display = 'none';

    fileInput.value = '';
  }

  // ── Навешиваем события ───────────────────────────────────
  function init() {
    // Drag & drop
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragging');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('dragging');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragging');
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    });

    // Клик по зоне (но не по кнопке)
    dropZone.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON') fileInput.click();
    });

    // Выбор через <input>
    fileInput.addEventListener('change', () => {
      if (fileInput.files[0]) handleFile(fileInput.files[0]);
    });

    // Кнопка «Удалить»
    document.getElementById('removeBtn').addEventListener('click', reset);
  }

  return { init, reset };
})();
