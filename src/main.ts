import './style.css';

const root = document.getElementById('app');
if (root) {
  root.innerHTML = `<main class="app">
    <h1>Ядро расчётов готово</h1>
    <p>Проверь тесты: <code>npm test</code></p>
  </main>`;
}
