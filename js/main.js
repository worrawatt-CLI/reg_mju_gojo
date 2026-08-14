(function () {
  'use strict';

  var today = startOfDay(new Date());

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function parseDate(text) {
    var p = String(text || '').split('-');
    if (p.length !== 3) return null;
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function daysBetween(from, to) {
    return Math.round((to - from) / 86400000);
  }

  function thaiDate(d) {
    try {
      return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return d.getDate() + '/' + (d.getMonth() + 1) + '/' + (d.getFullYear() + 543);
    }
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(today.getFullYear() + 543);

  var track = document.getElementById('track');
  var nextMilestone = null;

  if (track) {
    var stops = Array.prototype.slice.call(track.querySelectorAll('.track__stop'));
    var dates = stops.map(function (li) { return parseDate(li.getAttribute('data-date')); });
    var last = stops.length - 1;
    var doneCount = 0;

    stops.forEach(function (li, i) {
      li.classList.remove('is-done', 'is-now');
      if (dates[i] && dates[i] < today) {
        li.classList.add('is-done');
        doneCount++;
      }
    });

    if (doneCount <= last) {
      stops[doneCount].classList.add('is-now');
      nextMilestone = {
        date: dates[doneCount],
        name: stops[doneCount].querySelector('.track__name').textContent.trim()
      };
    }

    var span = 100 / last;
    var now = doneCount * span;

    if (doneCount > 0 && doneCount <= last) {
      var prev = dates[doneCount - 1];
      var next = dates[doneCount];
      var total = daysBetween(prev, next);
      if (total > 0) {
        var passed = Math.min(daysBetween(prev, today) / total, 1);
        now = (doneCount - 1) * span + passed * span;
      }
    }

    track.style.setProperty('--now', Math.min(now, 100).toFixed(1));
  }

  var cdNumber = document.getElementById('cdNumber');
  var cdWhat = document.getElementById('cdWhat');
  var nextSummary = document.getElementById('nextSummary');

  if (!nextMilestone) {
    var firstUpcoming = document.querySelector('#calTable tbody tr[data-start]');
    var rowsForNext = document.querySelectorAll('#calTable tbody tr[data-start]');
    for (var r = 0; r < rowsForNext.length; r++) {
      var s = parseDate(rowsForNext[r].getAttribute('data-start'));
      if (s && s >= today) {
        firstUpcoming = rowsForNext[r];
        nextMilestone = {
          date: s,
          name: rowsForNext[r].querySelector('td').textContent.replace(/^—\s*/, '').trim()
        };
        break;
      }
    }
  }

  if (nextMilestone && nextMilestone.date) {
    var left = Math.max(daysBetween(today, nextMilestone.date), 0);
    if (cdNumber) cdNumber.textContent = String(left);
    if (cdWhat) {
      cdWhat.textContent = left === 0
        ? 'วันนี้คือวัน' + nextMilestone.name
        : 'ก่อนถึง' + nextMilestone.name + ' ' + thaiDate(nextMilestone.date);
    }
    if (nextSummary) {
      nextSummary.innerHTML = 'ถัดไป: ' + nextMilestone.name + ' · เหลืออีก <strong>' + left + ' วัน</strong>';
    }
  }

  var calRows = document.querySelectorAll('#calTable tbody tr[data-start]');
  Array.prototype.forEach.call(calRows, function (row) {
    var chip = row.querySelector('.chip');
    if (!chip) return;

    var start = parseDate(row.getAttribute('data-start'));
    var end = parseDate(row.getAttribute('data-end')) || start;
    if (!start) return;

    var state = 'next';
    var label = 'กำลังจะถึง';

    if (today > end) {
      state = 'done';
      label = 'ผ่านแล้ว';
    } else if (today >= start) {
      state = 'now';
      label = 'กำลังดำเนินการ';
    }

    chip.className = 'chip chip--' + state;
    chip.textContent = label;
  });

  var pwToggle = document.getElementById('pwToggle');
  var password = document.getElementById('password');
  if (pwToggle && password) {
    pwToggle.addEventListener('click', function () {
      var shown = password.type === 'text';
      password.type = shown ? 'password' : 'text';
      pwToggle.textContent = shown ? 'แสดง' : 'ซ่อน';
      pwToggle.setAttribute('aria-pressed', shown ? 'false' : 'true');
      password.focus();
    });
  }

  var form = document.getElementById('signinForm');
  var formNote = document.getElementById('formNote');
  if (form && formNote) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var user = document.getElementById('username');

      if (!user.value.trim() || !password.value) {
        formNote.textContent = 'กรอกบัญชีผู้ใช้และรหัสผ่านให้ครบก่อนเข้าสู่ระบบ';
        formNote.hidden = false;
        (!user.value.trim() ? user : password).focus();
        return;
      }

      formNote.textContent = 'หน้านี้เป็นตัวอย่างสำหรับงานรายวิชา ระบบจึงไม่ส่งข้อมูลไปที่เซิร์ฟเวอร์';
      formNote.hidden = false;
    });
  }

  var applyFilter = document.getElementById('applyFilter');
  var filterNote = document.getElementById('filterNote');
  if (applyFilter && filterNote) {
    applyFilter.addEventListener('click', function () {
      filterNote.hidden = false;
    });
  }

  var searchForm = document.getElementById('studentSearchForm');
  var searchNote = document.getElementById('searchNote');
  var searchResult = document.getElementById('searchResult');

  if (searchForm && searchNote && searchResult) {
    var emptyHTML = searchResult.innerHTML;

    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var id = document.getElementById('studentId').value.trim();
      var first = document.getElementById('firstName').value.trim();
      var last = document.getElementById('lastName').value.trim();
      var status = document.getElementById('status');
      var limit = document.getElementById('limit').value;

      if (!id && !first && !last) {
        searchNote.textContent = 'กรอกเงื่อนไขอย่างน้อยหนึ่งช่อง เช่น เลขประจำตัว ชื่อ หรือนามสกุล';
        searchNote.hidden = false;
        document.getElementById('studentId').focus();
        return;
      }

      var terms = [];
      if (id) terms.push('เลขประจำตัว "' + id + '"');
      if (first) terms.push('ชื่อ "' + first + '"');
      if (last) terms.push('นามสกุล "' + last + '"');

      searchNote.textContent = 'หน้านี้เป็นตัวอย่างสำหรับงานรายวิชา จึงยังไม่ได้เชื่อมต่อฐานข้อมูลจริง';
      searchNote.hidden = false;

      searchResult.innerHTML =
        '<p class="result-empty">ค้นหาด้วย ' + terms.join(' · ') +
        ' · สถานภาพ: ' + status.options[status.selectedIndex].text +
        ' · แสดงไม่เกิน ' + limit + ' รายการ</p>';
    });

    searchForm.addEventListener('reset', function () {
      searchNote.hidden = true;
      searchResult.innerHTML = emptyHTML;
    });
  }

  var burger = document.querySelector('.home-burger[data-bs-toggle="dropdown"]');
  var burgerMenu = document.querySelector('.menu-drop');
  var hasBootstrap = !!(window.bootstrap && window.bootstrap.Dropdown);

  if (burger && burgerMenu && !hasBootstrap) {
    var setOpen = function (open) {
      burgerMenu.classList.toggle('show', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!burgerMenu.classList.contains('show'));
    });

    document.addEventListener('click', function (e) {
      if (!burgerMenu.contains(e.target) && e.target !== burger) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  var loginCover = document.getElementById('loginCover');
  if (loginCover) {
    var loginGradient = 'linear-gradient(158deg, var(--paddy-dk), var(--paddy) 70%, #2a7d57)';
    var dots = loginCover.querySelectorAll('.cover-dots button');
    Array.prototype.forEach.call(dots, function (dot) {
      dot.addEventListener('click', function () {
        var src = dot.getAttribute('data-image');
        if (!src) return;
        loginCover.style.backgroundImage = "url('" + src + "'), " + loginGradient;
        Array.prototype.forEach.call(dots, function (d) { d.classList.remove('is-active'); });
        dot.classList.add('is-active');
      });
    });
  }
})();