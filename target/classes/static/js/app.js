(() => {
  // Works whether opened via http://localhost:8080 or directly as a file (index.html double-click)
  const BASE = location.protocol.startsWith('http') && location.port === '8080' ? '' : 'http://localhost:8080';
  const API = BASE + '/api/v1/hostel-students';
  const CAP = 4; // keep equal to hostel.room-capacity in application.properties
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => '₹' + Number(n).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {day: '2-digit', month: 'short', year: 'numeric'});
  const ROOM_RE = /^[A-Za-z]{1,2}-\d{2,3}$/;
  let all = [], shown = [], mode = 'all', arg = {}, delId = null;
  const formModal = new bootstrap.Modal(document.getElementById('formModal'));
  const delModal = new bootstrap.Modal(document.getElementById('delModal'));

  const MSG = {400: 'Invalid data', 404: 'Not found', 409: 'Already exists', 500: 'Server error'};
  function logCall(method, path, status, ok) {
    const box = $('#apiLog'); if (!box) return;
    const row = document.createElement('div');
    row.className = 'logrow ' + (ok ? 'ok' : 'bad');
    row.innerHTML = `<span class="m ${method}">${method}</span><span class="p">/api/v1/hostel-students${esc(path)}</span><span class="s">${status}</span>`;
    box.prepend(row);
    while (box.children.length > 8) box.lastChild.remove();
  }


  /* ---------- Offline mode: same rules as the server, data kept in this browser ---------- */
  const LS_KEY = 'bunkroom_students_v1';
  let offlineDemo = false; // only switched on when the user clicks the demo button
  const loadLocal = () => {
    try { const d = JSON.parse(localStorage.getItem(LS_KEY)); if (Array.isArray(d)) return d; } catch (e) {}
    const mk = (id, n, r, d, t, p) => ({studentId: id, studentName: n, roomNumber: r, admissionDate: d, totalFees: t, feesPaid: p, pendingFees: t - p});
    const seed = [mk(1,'Aarav Shetty','A-101','2026-06-10',60000,60000), mk(2,'Rohan Naik','A-101','2026-06-12',60000,35000),
      mk(3,'Karthik Bhat','B-204','2026-07-02',55000,20000), mk(4,'Pranav Rao','B-204','2026-07-05',55000,55000),
      mk(5,'Manoj Kulal','B-204','2026-07-09',55000,10000), mk(6,'Deepak Poojary','C-12','2026-08-20',48000,48000)];
    saveLocal(seed); return seed;
  };
  const saveLocal = d => { try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch (e) {} };
  class HttpErr extends Error { constructor(status, msg) { super(msg); this.status = status; } }

  function checkBody(b, list, selfId) {
    const name = String(b.studentName || '').trim(), room = String(b.roomNumber || '').trim().toUpperCase();
    const total = Number(b.totalFees), paid = Number(b.feesPaid);
    if (name.length < 2 || name.length > 100) throw new HttpErr(400, 'Student name must be 2-100 characters');
    if (!ROOM_RE.test(room)) throw new HttpErr(400, 'Room number must look like A-101 or B-12');
    if (!b.admissionDate) throw new HttpErr(400, 'Admission date is required');
    if (b.admissionDate > new Date().toISOString().slice(0, 10)) throw new HttpErr(400, 'Admission date cannot be in the future');
    if (isNaN(total) || isNaN(paid) || total < 0 || paid < 0) throw new HttpErr(400, 'Fee values cannot be negative');
    if (paid > total) throw new HttpErr(400, 'Fees paid cannot exceed total fees');
    const others = list.filter(x => x.studentId !== selfId);
    if (others.some(x => x.studentName.toLowerCase() === name.toLowerCase() && x.roomNumber === room))
      throw new HttpErr(409, name + ' is already registered in room ' + room);
    if (others.filter(x => x.roomNumber === room).length >= CAP) throw new HttpErr(400, 'Room ' + room + ' is full (capacity ' + CAP + ')');
    return {studentName: name, roomNumber: room, admissionDate: b.admissionDate, totalFees: total, feesPaid: paid, pendingFees: total - paid};
  }

  function localApi(method, path, bodyText) {
    const list = loadLocal();
    const [p, qs] = path.split('?'), q = new URLSearchParams(qs || '');
    const body = bodyText ? JSON.parse(bodyText) : {};
    let m;
    if (method === 'GET' && (p === '' || p === '/')) return {status: 200, data: list};
    if (method === 'GET' && p === '/reports/pending-fees') return {status: 200, data: list.filter(x => x.pendingFees > 0)};
    if (method === 'GET' && p === '/reports/room') return {status: 200, data: list.filter(x => x.roomNumber === (q.get('roomNo') || '').toUpperCase())};
    if (method === 'GET' && p === '/reports/admissions') {
      if (q.get('start') > q.get('end')) throw new HttpErr(400, 'Start date must not be after end date');
      return {status: 200, data: list.filter(x => x.admissionDate >= q.get('start') && x.admissionDate <= q.get('end'))};
    }
    if (method === 'POST') {
      const rec = {studentId: list.reduce((a, x) => Math.max(a, x.studentId), 0) + 1, ...checkBody(body, list, null)};
      list.push(rec); saveLocal(list); return {status: 201, data: rec};
    }
    if ((m = p.match(/^\/(\d+)$/))) {
      const id = Number(m[1]), i = list.findIndex(x => x.studentId === id);
      if (i < 0) throw new HttpErr(404, 'Student not found with id ' + id);
      if (method === 'GET') return {status: 200, data: list[i]};
      if (method === 'PUT') { list[i] = {studentId: id, ...checkBody(body, list, id)}; saveLocal(list); return {status: 200, data: list[i]}; }
      if (method === 'DELETE') { list.splice(i, 1); saveLocal(list); return {status: 204, data: null}; }
    }
    throw new HttpErr(400, 'Unsupported request');
  }

  async function api(path = '', opts = {}) {
    const method = opts.method || 'GET';
    let r;
    try {
      r = await fetch(API + path, {headers: {'Content-Type': 'application/json'}, ...opts});
    } catch (e) {
      // Server not reachable: show help; only use browser demo mode if the user chose it
      $('#offline').classList.remove('d-none');
      $('#offHelp').classList.toggle('d-none', offlineDemo);
      $('#offDemo').classList.toggle('d-none', !offlineDemo);
      if (!offlineDemo) {
        logCall(method, path, 'no server', false);
        throw new Error('Cannot reach the server on localhost:8080. Start it with run.bat / ./run.sh');
      }
      try {
        const res = localApi(method, path, opts.body);
        logCall(method, path, res.status + ' (offline)', true);
        return res.data;
      } catch (err) {
        logCall(method, path, (err.status || 'error') + ' (offline)', false);
        throw err;
      }
    }
    $('#offline').classList.add('d-none');
    logCall(method, path, r.status, r.ok);
    if (r.status === 204) return null;
    const data = await r.json().catch(() => null);
    if (!r.ok) {
      const msg = data ? (data.errors ? Object.values(data.errors).join(' · ') : data.message) : (MSG[r.status] || 'Request failed') + ' (' + r.status + ')';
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
    }).join('') : '<tr><td colspan="7" class="empty">No students match this view. Change the filter or add a student.</td></tr>';
  }

  async function applyView() {
    try {
      if (mode === 'all') shown = all;
      else if (mode === 'pending') shown = await api('/reports/pending-fees');
      else if (mode === 'room') shown = await api('/reports/room?roomNo=' + encodeURIComponent(arg.room));
      else if (mode === 'range') shown = await api(`/reports/admissions?start=${arg.start}&end=${arg.end}`);
    } catch (e) { shown = []; toast(e.message, 'danger'); }
    renderBoard(); renderTable();
  }

  async function refresh() {
    try { all = await api(''); }
    catch (e) { all = []; toast(e.message, 'danger'); }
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
  $('#goRoom').addEventListener('click', () => {
    const r = $('#fRoomNo').value.trim().toUpperCase();
    if (!ROOM_RE.test(r)) return toast('Enter a room like A-101', 'warning');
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
    arg.room = b.dataset.room; $('#fRoomNo').value = arg.room;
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

  function openForm(s) {
    $('#studentForm').reset();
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
      if (bad) el.nextElementSibling.textContent = msg;
      if (bad) ok = false;
    };
    const name = $('#fName').value.trim(), total = parseFloat($('#fTotal').value), paid = parseFloat($('#fPaid').value);
    chk('#fName', name.length < 2 || name.length > 100, 'Enter a name of 2 to 100 characters');
    chk('#fRoom', !ROOM_RE.test($('#fRoom').value.trim()), 'Use a format like A-101 or B-12');
    chk('#fDate', !$('#fDate').value || $('#fDate').value > today(), 'Choose a date that is not in the future');
    chk('#fTotal', isNaN(total) || total < 0, 'Enter total fees of 0 or more');
    chk('#fPaid', isNaN(paid) || paid < 0 || (!isNaN(total) && paid > total), isNaN(paid) || paid < 0 ? 'Enter fees paid of 0 or more' : 'Fees paid cannot exceed total fees');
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

  $('#btnDemo').addEventListener('click', () => { offlineDemo = true; toast('Demo mode on: data is stored in this browser only', 'warning'); refresh(); });
  $('#btnRetry').addEventListener('click', () => { offlineDemo = false; refresh(); });
  refresh();
})();
