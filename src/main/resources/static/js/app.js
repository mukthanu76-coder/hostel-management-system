(() => {
  // Works when served by Spring Boot AND when index.html is opened directly from the folder
  const HOST = location.protocol === 'file:' ? 'http://localhost:8080' : '';
  const API = HOST + '/api/v1/hostel-students';
  const CAP = 4; // keep equal to hostel.room-capacity in application.properties
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => '₹' + Number(n).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {day: '2-digit', month: 'short', year: 'numeric'});
  const ROOM_RE = /^[A-Za-z]{1,2}-\d{2,3}$/;
  const NAME_RE = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
  const MIN_FEE = 1, MAX_FEE = 100000;
  // Room dropdown: 10 rooms in each block (edit this list to match your hostel)
  const BLOCKS = {A: 101, B: 201, C: 301};
  const roomList = () => Object.entries(BLOCKS).flatMap(([b, n]) => Array.from({length: 10}, (_, i) => `${b}-${n + i}`));
  function fillRooms(sel, extra) {
    const el = $(sel), keep = extra || el.value;
    let html = '<option value="">Select room</option>';
    for (const [b, n] of Object.entries(BLOCKS))
      html += `<optgroup label="Block ${b}">` + Array.from({length: 10}, (_, i) => `<option>${b}-${n + i}</option>`).join('') + '</optgroup>';
    if (extra && !roomList().includes(extra)) html += `<optgroup label="Other"><option>${esc(extra)}</option></optgroup>`;
    el.innerHTML = html; el.value = keep || '';
  }
  let all = [], shown = [], mode = 'all', arg = {}, delId = null, online = true;
  const formModal = new bootstrap.Modal(document.getElementById('formModal'));
  const delModal = new bootstrap.Modal(document.getElementById('delModal'));

  function setStatus(ok) {
    online = ok;
    $('#status').className = 'status ' + (ok ? 'on' : 'off');
    $('#status em').textContent = ok ? 'Server connected' : 'Server offline';
  }

  function log(method, path, code) {
    const L = $('#log');
    if (L.querySelector('.muted')) L.innerHTML = '';
    const ok = typeof code === 'number' && code < 400;
    const li = document.createElement('li');
    li.innerHTML = `<span class="m ${method}">${method}</span><code>${esc(path || '/')}</code><b class="${ok ? 'ok' : 'bad'}">${code}</b>`;
    L.prepend(li);
    while (L.children.length > 8) L.lastChild.remove();
  }

  async function api(path = '', opts = {}) {
    const method = opts.method || 'GET';
    let r;
    try {
      r = await fetch(API + path, {headers: {'Content-Type': 'application/json'}, ...opts});
    } catch (e) {
      setStatus(false); log(method, path, 'ERR');
      throw new Error('Cannot reach the server. Start the Spring Boot application (it must be running on http://localhost:8080) and try again.');
    }
    setStatus(true); log(method, path, r.status);
    if (r.status === 204) return null;
    const data = await r.json().catch(() => null);
    if (!r.ok) {
      const msg = data ? (data.errors ? Object.values(data.errors).join(' · ') : data.message) : 'Request failed (' + r.status + ')';
      throw new Error(msg);
    }
    return data;
  }

  function toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast align-items-center text-bg-${type} border-0`;
    el.setAttribute('role', 'alert');
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${esc(msg)}</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`;
    $('#toasts').append(el);
    new bootstrap.Toast(el, {delay: 3500}).show();
    el.addEventListener('hidden.bs.toast', () => el.remove());
  }

  function countTo(el, to, isMoney) {
    const from = Number(el.dataset.v || 0), t0 = performance.now(), D = 900;
    el.dataset.v = to;
    (function step(t) {
      const p = Math.min((t - t0) / D, 1), v = from + (to - from) * (1 - Math.pow(1 - p, 3));
      el.textContent = isMoney ? '₹' + Math.round(v).toLocaleString('en-IN') : Math.round(v);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function renderBoard() {
    const g = {};
    all.forEach(s => (g[s.roomNumber] = g[s.roomNumber] || []).push(s));
    const rooms = Object.keys(g).sort();
    countTo($('#sStudents'), all.length);
    countTo($('#sRooms'), rooms.length);
    countTo($('#sPaid'), all.reduce((a, s) => a + Number(s.feesPaid), 0), true);
    countTo($('#sPending'), all.reduce((a, s) => a + Number(s.pendingFees), 0), true);
    $('#roomMap').innerHTML = rooms.length ? rooms.map((r, i) => {
      const n = g[r].length;
      const beds = Array.from({length: CAP}, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('');
      const sel = mode === 'room' && arg.room === r ? ' sel' : '';
      return `<button class="plate${n >= CAP ? ' full' : ''}${sel}" data-room="${esc(r)}" style="--i:${i}" aria-label="Room ${esc(r)}, ${n} of ${CAP} beds taken"><b>${esc(r)}</b><div class="beds">${beds}</div><small>${n >= CAP ? 'Full' : n + ' of ' + CAP + ' beds'}</small></button>`;
    }).join('') : '<p class="muted m-0">No rooms in use yet. Add a student to hang the first plate.</p>';
  }

  function renderTable() {
    const q = $('#search').value.trim().toLowerCase();
    const rows = shown.filter(s => !q || s.studentName.toLowerCase().includes(q) || s.roomNumber.toLowerCase().includes(q) || String(s.studentId) === q);
    $('#count').textContent = rows.length + (rows.length === 1 ? ' record' : ' records');
    $('#tbody').innerHTML = rows.length ? rows.map(s => {
      const total = Number(s.totalFees), paid = Number(s.feesPaid);
      const pct = total > 0 ? Math.round(paid / total * 100) : 100;
      const pend = Number(s.pendingFees);
      return `<tr>
        <td>${s.studentId}</td>
        <td><span class="avatar">${esc(s.studentName.charAt(0).toUpperCase())}</span>${esc(s.studentName)}</td>
        <td><span class="chip">${esc(s.roomNumber)}</span></td>
        <td>${fmtDate(s.admissionDate)}</td>
        <td>${money(paid)} <span class="muted">of ${money(total)}</span><div class="pbar" title="${pct}% paid"><span style="--w:${pct}%"></span></div></td>
        <td class="${pend > 0 ? 'due' : 'clear'}">${pend > 0 ? money(pend) : 'Cleared'}</td>
        <td class="text-end"><button class="icon-btn" data-act="edit" data-id="${s.studentId}" aria-label="Edit ${esc(s.studentName)}"><i class="bi bi-pencil-fill"></i></button><button class="icon-btn del" data-act="del" data-id="${s.studentId}" aria-label="Delete ${esc(s.studentName)}"><i class="bi bi-trash3-fill"></i></button></td></tr>`;
    }).join('') : `<tr><td colspan="7" class="empty">${online ? 'No students match this view. Change the filter or add a student.' : 'The server is offline. Start the Spring Boot application, then reload this page.'}</td></tr>`;
  }

  async function applyView() {
    try {
      if (mode === 'all') shown = all;
      else if (mode === 'pending') shown = await api('/reports/pending-fees');
      else if (mode === 'room') shown = await api('/reports/room?roomNo=' + encodeURIComponent(arg.room));
      else if (mode === 'id') shown = [await api('/' + arg.id)];
      else if (mode === 'range') shown = await api(`/reports/admissions?start=${arg.start}&end=${arg.end}`);
    } catch (e) { shown = []; toast(e.message, 'danger'); }
    renderBoard(); renderTable();
  }

  async function refresh() {
    try { all = await api(''); }
    catch (e) { all = []; toast('Cannot reach the server: ' + e.message, 'danger'); }
    await applyView();
  }

  function setMode(m) {
    mode = m;
    $$('.pill').forEach(p => p.classList.toggle('active', p.dataset.mode === m));
    $('#fRoomBox').classList.toggle('d-none', m !== 'room');
    $('#fRangeBox').classList.toggle('d-none', m !== 'range');
    if (m === 'all' || m === 'pending') applyView();
  }

  $$('.pill').forEach(p => p.addEventListener('click', () => setMode(p.dataset.mode)));
  $('#search').addEventListener('input', renderTable);
  $('#goId').addEventListener('click', () => {
    const v = parseInt($('#fFindId').value, 10);
    if (!v || v < 1) return toast('Enter a valid student ID', 'warning');
    setMode('id'); arg.id = v; applyView();
  });
  $('#goRoom').addEventListener('click', () => {
    const r = $('#fRoomNo').value.trim().toUpperCase();
    if (!r) return toast('Select a room first', 'warning');
    arg.room = r; applyView();
  });
  $('#goRange').addEventListener('click', () => {
    const s = $('#fStart').value, e = $('#fEnd').value;
    if (!s || !e) return toast('Choose both dates', 'warning');
    if (s > e) return toast('Start date must not be after end date', 'warning');
    arg.start = s; arg.end = e; applyView();
  });
  $('#roomMap').addEventListener('click', e => {
    const b = e.target.closest('.plate'); if (!b) return;
    arg.room = b.dataset.room; fillRooms('#fRoomNo', arg.room); $('#fRoomNo').value = arg.room;
    setMode('room'); applyView();
    $('.ledger').scrollIntoView({behavior: 'smooth', block: 'start'});
  });

  /* ---------- form ---------- */
  const today = () => new Date().toISOString().slice(0, 10);
  const calc = () => {
    const t = parseFloat($('#fTotal').value) || 0, p = parseFloat($('#fPaid').value) || 0;
    $('#fPending').textContent = money(Math.max(t - p, 0));
  };
  ['#fTotal', '#fPaid'].forEach(s => $(s).addEventListener('input', calc));

  // Name: letters and single spaces only
  $('#fName').addEventListener('input', function () {
    this.value = this.value.replace(/[^a-zA-Z ]/g, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ');
  });
  // Fees: block - + e
  ['#fTotal', '#fPaid'].forEach(s => $(s).addEventListener('keydown', e => {
    if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
  }));

  function openForm(s) {
    $('#studentForm').reset();
    fillRooms('#fRoom', s ? s.roomNumber : '');
    $$('#studentForm .is-invalid').forEach(el => el.classList.remove('is-invalid'));
    $('#fDate').max = today();
    $('#formTitle').textContent = s ? 'Edit student' : 'Add student';
    $('#fId').value = s ? s.studentId : '';
    if (s) {
      $('#fName').value = s.studentName; $('#fRoom').value = s.roomNumber; $('#fDate').value = s.admissionDate;
      $('#fTotal').value = s.totalFees; $('#fPaid').value = s.feesPaid;
    } else $('#fDate').value = today();
    calc(); formModal.show();
  }

  function validate() {
    let ok = true;
    const chk = (sel, bad, msg) => {
      const el = $(sel); el.classList.toggle('is-invalid', bad);
      if (bad) { el.nextElementSibling.textContent = msg; ok = false; }
    };
    const name = $('#fName').value.trim(), total = parseFloat($('#fTotal').value), paid = parseFloat($('#fPaid').value);
    const feeBad = v => isNaN(v) || v < MIN_FEE || v > MAX_FEE;
    chk('#fName', !NAME_RE.test(name) || name.length < 2 || name.length > 100, 'Use letters and single spaces only (2 to 100 characters)');
    chk('#fRoom', !$('#fRoom').value, 'Select a room from the list');
    chk('#fDate', !$('#fDate').value || $('#fDate').value > today(), 'Choose a date that is not in the future');
    chk('#fTotal', feeBad(total), `Total fees must be between ${MIN_FEE} and ${MAX_FEE}`);
    chk('#fPaid', feeBad(paid) || (!isNaN(total) && paid > total), feeBad(paid) ? `Fees paid must be between ${MIN_FEE} and ${MAX_FEE}` : 'Fees paid cannot exceed total fees');
    return ok;
  }

  $('#btnAdd').addEventListener('click', () => openForm(null));
  $('#studentForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (!validate()) return;
    const id = $('#fId').value;
    const body = {
      studentName: $('#fName').value.trim(), roomNumber: $('#fRoom').value.trim().toUpperCase(),
      admissionDate: $('#fDate').value, totalFees: parseFloat($('#fTotal').value), feesPaid: parseFloat($('#fPaid').value)
    };
    $('#btnSave').disabled = true;
    try {
      await api(id ? '/' + id : '', {method: id ? 'PUT' : 'POST', body: JSON.stringify(body)});
      formModal.hide(); toast(id ? 'Student updated' : 'Student added');
      await refresh();
    } catch (err) { toast(err.message, 'danger'); }
    $('#btnSave').disabled = false;
  });

  $('#tbody').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const s = all.find(x => x.studentId === Number(b.dataset.id)); if (!s) return;
    if (b.dataset.act === 'edit') openForm(s);
    else { delId = s.studentId; $('#delName').textContent = s.studentName; delModal.show(); }
  });
  $('#confirmDel').addEventListener('click', async () => {
    try { await api('/' + delId, {method: 'DELETE'}); delModal.hide(); toast('Student deleted'); await refresh(); }
    catch (err) { toast(err.message, 'danger'); }
  });

  fillRooms('#fRoom'); fillRooms('#fRoomNo');
  refresh();
})();