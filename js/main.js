(function () {
  'use strict';

  /* Мобильное меню */
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  function toggleMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  }
  burger.addEventListener('click', function () { toggleMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') toggleMenu(false); });

  /* Барабанный счётчик в первом экране: 5 целых (чёрные) + 2 дробных (красные) разряда */
  var odo = document.getElementById('odo'), CELLS = 60, drums = [];
  var cells = '';
  for (var c = 0; c < CELLS; c++) cells += '<i>' + (c % 10) + '</i>';
  for (var k = 0; k < 7; k++) {
    var d = document.createElement('div');
    d.className = 'd' + (k > 4 ? ' f' : '');
    d.innerHTML = '<b>' + cells + '</b>';
    odo.appendChild(d);
    drums.push({ el: d.firstChild, p: 0 });
  }
  function draw(dr, animate) {
    dr.el.style.transition = animate ? '' : 'none';
    dr.el.style.transform = 'translateY(-' + (dr.p * 100 / CELLS) + '%)';
  }
  function show(value) {
    var s = String(value);
    while (s.length < 7) s = '0' + s;
    drums.forEach(function (dr, i) {
      var target = +s[i], delta = (target - dr.p % 10 + 10) % 10;
      if (!delta) return;
      dr.p += delta;
      if (dr.p >= 40) {            // бесшумный сброс, чтобы лента не кончилась
        var reset = dr.p - 30;
        dr.el.addEventListener('transitionend', function once() {
          dr.el.removeEventListener('transitionend', once);
          dr.p = reset; draw(dr, false);
        });
      }
      draw(dr, true);
    });
  }
  var reading = 49587;             // 0049587 — показание со снимка циферблата
  drums.forEach(function (dr) { draw(dr, false); });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { show(reading); } else {
    setTimeout(function () { show(reading); }, 1600);     // после прохода «сканера»
    setInterval(function () { reading += 1; show(reading); }, 3200);
  }

  /* Этапы распознавания */
  var steps = [
    ['s1', 'Исходный снимок циферблата прибора учёта'],
    ['s2', 'Изображение циферблата после обработки на первом шаге'],
    ['s3', 'Бинаризация изображения циферблата'],
    ['s4', 'Выравнивание изображения для определения положения всех барабанов с цифрами'],
    ['s5', 'Раздельная обработка целых (чёрный) и дробных (красный) разрядов с указанием точности (ACC) определения числа']
  ];
  var img = document.getElementById('step-img'), cap = document.getElementById('step-cap');
  var tabs = document.querySelectorAll('.tabs button');
  tabs.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) { b.setAttribute('aria-selected', b === btn); });
      img.src = 'assets/' + steps[idx][0] + '.webp';
      cap.textContent = steps[idx][1];
      img.alt = steps[idx][1];
    });
  });
})();
