// Storage & Cylinder Fit Calculator
'use strict';

// Internal state stored in cm and cm^3
const storages = [];   // {label, l, w, h, volume, remaining} (cm, cm^3)
const cylinders = [];  // {label, d, len, qty, volume, totalVol} (cm, cm^3)
let chart = null;
let lastCalculated = false;

const $ = function(id){ return document.getElementById(id); };

// --- Unit helpers ---
function currentUnit(){ return $('unitSelect').value; }
function unitLabel(){ return currentUnit(); }
function getUnitFactor(){
  const u = currentUnit();
  if (u === 'cm') return 1;
  if (u === 'm')  return 100;
  if (u === 'in') return 2.54;
  return 1;
}
function fmtLen(cm){
  const val = cm / getUnitFactor();
  return +val.toFixed(3);
}
function fmtVol(cm3){
  const f3 = Math.pow(getUnitFactor(), 3);
  const val = cm3 / f3;
  return +val.toFixed(2);
}
function volUnit3(){ return unitLabel() + '³'; }

function num(v){
  if (Number.isFinite(v)) {
    return v;
  }
  return NaN;
}

// ---------- RENDER: STORAGE ----------
function renderStorageTable(){
  const container = $('storageTable');
  const u = unitLabel();
  if (storages.length === 0){
    container.innerHTML = '<div class="empty">No storage areas added yet.</div>';
    return;
  }
  let html = ''
    + '<div class="table-responsive">'
    + '<table id="storageData" class="table table-striped table-bordered align-middle">'
    + '<thead>'
    + '<tr>'
    + '<th>Label</th>'
    + '<th>Length (' + u + ')</th>'
    + '<th>Width (' + u + ')</th>'
    + '<th>Height (' + u + ')</th>'
    + '<th>Volume (' + volUnit3() + ')</th>'
    + '<th style="width:160px">Actions</th>'
    + '</tr>'
    + '</thead>'
    + '<tbody>';
  html += storages.map(function(s,i){
    return ''
      + '<tr>'
      + '<td>' + s.label + '</td>'
      + '<td>' + fmtLen(s.l) + '</td>'
      + '<td>' + fmtLen(s.w) + '</td>'
      + '<td>' + fmtLen(s.h) + '</td>'
      + '<td>' + fmtVol(s.volume) + '</td>'
      + '<td class="text-center">'
      + '  <div class="btn-group" role="group">'
      + '    <button class="btn btn-secondary btn-sm" onclick="editStorage(' + i + ')">Edit</button>'
      + '    <button class="btn btn-danger btn-sm" onclick="deleteStorage(' + i + ')">Delete</button>'
      + '  </div>'
      + '</td>'
      + '</tr>';
  }).join('');
  html += '</tbody></table></div>';
  container.innerHTML = html;
}

// ---------- RENDER: CYLINDERS ----------
function renderCylinderTable(){
  const container = $('cylinderTable');
  const u = unitLabel();
  if (cylinders.length === 0){
    container.innerHTML = '<div class="empty">No cylinder groups added yet.</div>';
    return;
  }
  let html = ''
    + '<div class="table-responsive">'
    + '<table id="cylinderData" class="table table-striped table-bordered align-middle">'
    + '<thead>'
    + '<tr>'
    + '<th>Label</th>'
    + '<th>Diameter (' + u + ')</th>'
    + '<th>Length (' + u + ')</th>'
    + '<th>Quantity</th>'
    + '<th>Volume (each ' + volUnit3() + ')</th>'
    + '<th>Total Volume (' + volUnit3() + ')</th>'
    + '<th style="width:160px">Actions</th>'
    + '</tr>'
    + '</thead>'
    + '<tbody>';
  html += cylinders.map(function(c,i){
    return ''
      + '<tr>'
      + '<td>' + c.label + '</td>'
      + '<td>' + fmtLen(c.d) + '</td>'
      + '<td>' + fmtLen(c.len) + '</td>'
      + '<td>' + c.qty + '</td>'
      + '<td>' + fmtVol(c.volume) + '</td>'
      + '<td>' + fmtVol(c.totalVol) + '</td>'
      + '<td class="text-center">'
      + '  <div class="btn-group" role="group">'
      + '    <button class="btn btn-secondary btn-sm" onclick="editCylinder(' + i + ')">Edit</button>'
      + '    <button class="btn btn-danger btn-sm" onclick="deleteCylinder(' + i + ')">Delete</button>'
      + '  </div>'
      + '</td>'
      + '</tr>';
  }).join('');
  html += '</tbody></table></div>';
  container.innerHTML = html;
}

// ---------- ADD: STORAGE ----------
function addStorage(){
  const factor = getUnitFactor();
  const label = ($('storageLabel').value.trim() || ('Storage ' + (storages.length + 1)));
  const l = num(parseFloat($('storageLength').value));
  const w = num(parseFloat($('storageWidth').value));
  const h = num(parseFloat($('storageHeight').value));

  if (!Number.isFinite(l) || l <= 0 || !Number.isFinite(w) || w <= 0 || !Number.isFinite(h) || h <= 0){
    alert('Please enter positive Length, Width, and Height.');
    return;
  }

  const lCm = l * factor, wCm = w * factor, hCm = h * factor;
  const volume = lCm * wCm * hCm;

  storages.push({
    label: label, l:lCm, w:wCm, h:hCm, volume: volume, remaining: volume
  });

  $('storageLabel').value = '';
  $('storageLength').value = '';
  $('storageWidth').value  = '';
  $('storageHeight').value = '';

  renderStorageTable();
  lastCalculated = false;
  resetResultsView();
}

// ---------- ADD: CYLINDER ----------
function addCylinderGroup(){
  const factor = getUnitFactor();
  const label = ($('cylinderLabel').value.trim() || ('Cylinders ' + (cylinders.length + 1)));
  const d = num(parseFloat($('cylinderDiameter').value));
  const len = num(parseFloat($('cylinderLength').value));
  const qty = num(parseInt($('cylinderQuantity').value,10));

  if (!Number.isFinite(d) || d <= 0 || !Number.isFinite(len) || len <= 0 || !Number.isFinite(qty) || qty <= 0){
    alert('Please enter positive Diameter, Length and Quantity.');
    return;
  }

  const dCm = d * factor, lenCm = len * factor;
  const r = dCm/2;
  const vol = Math.PI * r * r * lenCm;

  cylinders.push({
    label: label, d:dCm, len:lenCm, qty:qty, volume:vol, totalVol:vol*qty
  });

  $('cylinderLabel').value = '';
  $('cylinderDiameter').value = '';
  $('cylinderLength').value = '';
  $('cylinderQuantity').value = '';

  renderCylinderTable();
  lastCalculated = false;
  resetResultsView();
}

// ---------- EDIT / DELETE ----------
function editStorage(index){
  const s = storages[index];
  $('storageLabel').value = s.label;
  $('storageLength').value = fmtLen(s.l);
  $('storageWidth').value  = fmtLen(s.w);
  $('storageHeight').value = fmtLen(s.h);
  deleteStorage(index, false);
}
function deleteStorage(index, ask){
  let shouldAsk = true;
  if (typeof ask !== 'undefined') {
    shouldAsk = ask;
  }
  if (shouldAsk){
    const ok = confirm('Delete storage "' + storages[index].label + '"');
    if (!ok) return;
  }
  storages.splice(index,1);
  renderStorageTable();
  lastCalculated = false;
  resetResultsView();
}

function editCylinder(index){
  const c = cylinders[index];
  $('cylinderLabel').value = c.label;
  $('cylinderDiameter').value = fmtLen(c.d);
  $('cylinderLength').value = fmtLen(c.len);
  $('cylinderQuantity').value = c.qty;
  deleteCylinder(index, false);
}
function deleteCylinder(index, ask){
  let shouldAsk = true;
  if (typeof ask !== 'undefined') {
    shouldAsk = ask;
  }
  if (shouldAsk){
    const ok = confirm('Delete cylinder group "' + cylinders[index].label + '"');
    if (!ok) return;
  }
  cylinders.splice(index,1);
  renderCylinderTable();
  lastCalculated = false;
  resetResultsView();
}

// ---------- CALCULATE FIT ----------
function calculateFit(){
  if (storages.length === 0 && cylinders.length === 0){
    $('output').innerHTML = '<div class="empty">Add storages and cylinder groups first.</div>';
    $('resultsTable').innerHTML = '';
    renderChart();
    lastCalculated = false;
    return;
  }

  // reset remaining in cm^3
  storages.forEach(function(s){ s.remaining = s.volume; });

  const keepTogether = $('keepTogether').checked;
  let output = '';
  const resultRows = [];

  cylinders.forEach(function(cyl){
    let qtyLeft = cyl.qty;
    for (let i = 0; i < storages.length; i++){
      const s = storages[i];
      const fitCount = Math.floor(s.remaining / cyl.volume);
      if (keepTogether && fitCount < qtyLeft) {
        continue;
      }

      const placing = Math.min(qtyLeft, fitCount);
      if (placing > 0){
        s.remaining -= placing * cyl.volume;
        qtyLeft     -= placing;
        output += '<p class="mb-1">Placed <span class="fw-semibold">' + placing + '</span> of <span class="fw-semibold">' + cyl.label + '</span> into <span class="fw-semibold">' + s.label + '</span>.</p>';
        resultRows.push([cyl.label, s.label, placing, cyl.volume, placing*cyl.volume]); // store cm^3
      }
      if (qtyLeft === 0) break;
    }
    if (qtyLeft > 0){
      output += '<p class="mb-1"><span class="fw-semibold">' + qtyLeft + '</span> of <span class="fw-semibold">' + cyl.label + '</span> could not fit.</p>';
      resultRows.push([cyl.label, 'Not Placed', qtyLeft, cyl.volume, qtyLeft*cyl.volume]);
    }
  });

  // remaining volume summary
  storages.forEach(function(s){
    output += '<p class="mb-1">' + s.label + ' remaining volume: <span class="fw-semibold">' + fmtVol(s.remaining) + ' ' + volUnit3() + '</span></p>';
  });

  $('output').innerHTML = output || '<div class="empty">No placements made.</div>';

  if (resultRows.length > 0){
    let html = ''
      + '<div class="table-responsive">'
      + '<table id="resultsData" class="table table-striped table-bordered align-middle">'
      + '<thead>'
      + '<tr>'
      + '<th>Cylinder Group</th>'
      + '<th>Storage Area</th>'
      + '<th>Placed Qty</th>'
      + '<th>Volume Each (' + volUnit3() + ')</th>'
      + '<th>Total Volume (' + volUnit3() + ')</th>'
      + '</tr>'
      + '</thead>'
      + '<tbody>';
    html += resultRows.map(function(r){
      return '<tr>'
        + '<td>' + r[0] + '</td>'
        + '<td>' + r[1] + '</td>'
        + '<td>' + r[2] + '</td>'
        + '<td>' + fmtVol(r[3]) + '</td>'
        + '<td>' + fmtVol(r[4]) + '</td>'
        + '</tr>';
    }).join('');
    html += '</tbody></table></div>';
    $('resultsTable').innerHTML = html;
  } else {
    $('resultsTable').innerHTML = '';
  }

  lastCalculated = true;
  renderChart();
}

// ---------- DOWNLOAD: RESULTS TABLE ONLY ----------
function downloadExcel(){
  const table = document.getElementById('resultsData');
  if (!table){
    alert('No results table to download yet.');
    return;
  }
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.table_to_sheet(table);
  XLSX.utils.book_append_sheet(wb, ws, 'Results');
  XLSX.writeFile(wb, 'results.xlsx');
}

// ---------- CHART ----------
function renderChart(){
  const labels = storages.map(function(s){ return s.label; });

  const usedCm3 = storages.map(function(s){
    let rem = s.volume;
    if (typeof s.remaining !== 'undefined') {
      rem = s.remaining;
    }
    return s.volume - rem;
  });

  const remainingCm3 = storages.map(function(s){
    if (typeof s.remaining !== 'undefined') {
      return s.remaining;
    }
    return s.volume;
  });

  const used = usedCm3.map(function(v){ return +fmtVol(v); });
  const remaining = remainingCm3.map(function(v){ return +fmtVol(v); });

  const ctx = $('chart').getContext('2d');

  const data = {
    labels: labels,
    datasets: [
      { label: 'Used Volume (' + volUnit3() + ')', data: used, backgroundColor: 'rgba(75, 192, 192, 0.7)' },
      { label: 'Remaining Volume (' + volUnit3() + ')', data: remaining, backgroundColor: 'rgba(255, 99, 132, 0.7)' }
    ]
  };

  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'bar',
    data: data,
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: volUnit3() }
        }
      },
      plugins: { legend: { position: 'top' } }
    }
  });
}

function resetResultsView(){
  $('output').innerHTML = '<div class="empty">Run a calculation to see placement details.</div>';
  $('resultsTable').innerHTML = '';
  renderChart();
}

// ---------- EVENT BINDINGS ----------
$('addStorageBtn').addEventListener('click', addStorage);
$('addCylinderBtn').addEventListener('click', addCylinderGroup);
$('calcBtn').addEventListener('click', calculateFit);
$('downloadBtn').addEventListener('click', downloadExcel);

$('unitSelect').addEventListener('change', function(){
  renderStorageTable();
  renderCylinderTable();
  if (lastCalculated) { calculateFit(); } else { renderChart(); }
});

['storageHeight','cylinderQuantity'].forEach(function(id){
  $(id).addEventListener('keydown', function(e){
    if (e.key === 'Enter'){
      if (id === 'storageHeight') addStorage();
      else addCylinderGroup();
    }
  });
});

// Expose edit/delete for inline onclick
window.editStorage = editStorage;
window.deleteStorage = deleteStorage;
window.editCylinder = editCylinder;
window.deleteCylinder = deleteCylinder;

// Initial chart
renderChart();
