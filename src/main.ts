import './style.css';
import { initTabs } from './ui/tabs';
import { mountChassisTab } from './ui/chassis';

initTabs();
mountChassisTab();

// Заглушки для вкладок, которые будут реализованы позже
const trainPanel = document.getElementById('tab-train');
if (trainPanel) {
  trainPanel.innerHTML = `
    <h2>Тягач + полуприцеп</h2>
    <p class="hint">Функционал в разработке. Скоро здесь появится полный расчёт автопоезда.</p>
  `;
}

const lengthPanel = document.getElementById('tab-length');
if (lengthPanel) {
  lengthPanel.innerHTML = `
    <h2>Длина автопоезда</h2>
    <p class="hint">Функционал в разработке. Скоро здесь появится расчёт длины.</p>
  `;
}
