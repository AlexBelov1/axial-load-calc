import './style.css';
import { initTabs } from './ui/tabs';
import { mountChassisTab } from './ui/chassis';
import { mountTrainTab } from './ui/train';

initTabs();
mountChassisTab();
mountTrainTab();

// Заглушка для вкладки, которая будет реализована позже
const lengthPanel = document.getElementById('tab-length');
if (lengthPanel) {
  lengthPanel.innerHTML = `
    <h2>Длина автопоезда</h2>
    <p class="hint">Функционал в разработке. Скоро здесь появится расчёт длины.</p>
  `;
}
