/* ============ Мобильные улучшения ============ */

(function () {
  'use strict';

  // 1) Добавляем data-label для карточек из th (нужно для @media карточек)
  function addDataLabels(root) {
    if (!root) return;
    root.querySelectorAll('table').forEach((table) => {
      const ths = Array.from(table.querySelectorAll('thead th')).map((th) =>
        th.textContent.trim()
      );
      if (!ths.length) return;
      table.querySelectorAll('tbody tr').forEach((tr) => {
        tr.querySelectorAll('td').forEach((td, i) => {
          if (!td.dataset.label && ths[i]) td.dataset.label = ths[i];
        });
      });
    });
  }

  // Наблюдаем за тремя контейнерами результатов
  const resultsIds = ['results-chassis', 'results-tt', 'results-length'];
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      if (m.target && m.target.classList &&
          m.target.classList.contains('results')) {
        addDataLabels(m.target);
      }
    });
  });

  window.addEventListener('DOMContentLoaded', () => {
    resultsIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el, { childList: true, subtree: true });
    });

    // 2) Кнопка «Поделиться» для каждого результата
    resultsIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const actionsBar = el.previousElementSibling;
      if (!actionsBar || !actionsBar.classList.contains('actions')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-small';
      btn.textContent = '📤 Поделиться';
      btn.style.marginLeft = 'auto';
      btn.addEventListener('click', async () => {
        const text = el.innerText.trim();
        if (!text) {
          alert('Сначала нажмите «Пересчитать»');
          return;
        }
        if (navigator.share) {
          try {
            await navigator.share({
              title: 'Расчёт осевых нагрузок',
              text: text,
            });
          } catch (_) { /* пользователь отменил */ }
        } else {
          try {
            await navigator.clipboard.writeText(text);
            btn.textContent = '✅ Скопировано';
            setTimeout(() => (btn.textContent = '📤 Поделиться'), 1500);
          } catch {
            alert('Не удалось скопировать. Скопируйте вручную.');
          }
        }
      });
      actionsBar.appendChild(btn);
    });

    // 3) Регистрация service worker только в браузере
    if ('serviceWorker' in navigator && !window.Capacitor) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });

  // 4) Блокировка случайного зума двойным тапом (iOS)
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });

})();
