// =====================================================================
// GOOGLE APPS SCRIPT - BRIDGE DAPUR NUSANTARA
// Sheet: Pesanan (Semua), Reguler, PO, Laporan (Arsip), Pengaturan
// =====================================================================

const SHEET_NAMES = {
  ALL: 'Pesanan',
  REGULER: 'Reguler',
  PO: 'PO',
  LAPORAN: 'Laporan',
  SETTINGS: 'Pengaturan'
};

// 21 Kolom standar untuk sheet Pesanan, Reguler, dan Laporan
const MAIN_HEADERS = [
  'ID Pesanan', 'Status', 'Tipe Pesanan', 'Nama Pemesan', 'No. WA',
  'Alamat', 'Cabang Pickup', 'Tanggal Jadwal', 'Waktu Jadwal',
  'Jenis Pesanan (PO)', 'Metode Pembayaran', 'Total', 'Waktu Pesan',
  'Alasan Pembatalan', 'Items JSON', 'Kode Kupon', 'Diskon',
  'Zona Ongkir', 'Ongkir', 'Subtotal', 'Gratis Produk'
];

// Kolom khusus sheet PO (lebih ringkas & fokus ke produksi/pengiriman)
const PO_HEADERS = [
  'ID Pesanan', 'Status', 'Tanggal Jadwal', 'Waktu Jadwal',
  'Nama Pemesan', 'No. WA', 'Tipe Pesanan', 'Alamat / Cabang',
  'Ringkasan Item', 'Total', 'Metode Pembayaran', 'Waktu Pesan',
  'Alasan Pembatalan', 'Items JSON'
];

function getOrCreateSheet(sheetName, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
    sheet.appendRow(headers);
  }
  return sheet;
}

function splitSchedule(scheduleStr) {
  const raw = String(scheduleStr || '').trim();
  if (!raw) return { tanggal: '', waktu: '' };
  const idx = raw.indexOf(',');
  if (idx !== -1) {
    const secondPart = raw.slice(idx + 1).trim();
    const secondIdx = secondPart.indexOf(',');
    if (secondIdx !== -1) {
      return {
        tanggal: raw.slice(0, idx + 1 + secondIdx).trim(),
        waktu: secondPart.slice(secondIdx + 1).trim()
      };
    }
    return {
      tanggal: raw.slice(0, idx).trim(),
      waktu: secondPart
    };
  }
  return { tanggal: '', waktu: raw };
}

function isOrderPOFlag(order) {
  if (!order || !Array.isArray(order.items)) return false;
  return order.items.some(function(it) {
    return Boolean(it.isPO || String(it.name || '').indexOf('[PO]') !== -1);
  });
}

function formatItemsSummary(items) {
  if (!Array.isArray(items)) return '';
  return items.map(function(it) {
    const tag = it.isPO ? '[PO] ' : '';
    const variant = it.variant ? ' (' + it.variant + ')' : '';
    const note = it.note ? ' "' + it.note + '"' : '';
    return tag + (it.qty || 1) + 'x ' + (it.name || '') + variant + note;
  }).join('; ');
}

function orderToMainRow(order) {
  const sch = splitSchedule(order.schedule);
  const isPO = isOrderPOFlag(order);
  return [
    String(order.id || ''),
    String(order.status || 'incoming'),
    String(order.orderType || ''),
    String(order.customerName || ''),
    String(order.customerPhone || ''),
    String(order.address || ''),
    String(order.pickupBranch || ''),
    sch.tanggal,
    sch.waktu,
    isPO ? 'PO' : 'Reguler',
    String(order.paymentMethod || ''),
    Number(order.total || 0),
    String(order.createdAt || ''),
    String(order.cancelReason || ''),
    JSON.stringify(Array.isArray(order.items) ? order.items : []),
    String(order.couponCode || ''),
    Number(order.discount || 0),
    String(order.shippingZone || ''),
    Number(order.shippingFee || 0),
    Number(order.subtotal || 0),
    String(order.freeProduct || '')
  ];
}

function orderToPoRow(order) {
  const sch = splitSchedule(order.schedule);
  const lokasi = order.pickupBranch ? ('Pickup: ' + order.pickupBranch) : String(order.address || '');
  return [
    String(order.id || ''),
    String(order.status || 'incoming'),
    sch.tanggal,
    sch.waktu,
    String(order.customerName || ''),
    String(order.customerPhone || ''),
    String(order.orderType || ''),
    lokasi,
    formatItemsSummary(order.items),
    Number(order.total || 0),
    String(order.paymentMethod || ''),
    String(order.createdAt || ''),
    String(order.cancelReason || ''),
    JSON.stringify(Array.isArray(order.items) ? order.items : [])
  ];
}

function rowToOrder(row) {
  let items = [];
  try {
    items = JSON.parse(row[14] || '[]');
  } catch (e) {
    items = [];
  }
  const tgl = String(row[7] || '').trim();
  const wkt = String(row[8] || '').trim();
  const schedule = (tgl && wkt) ? (tgl + ', ' + wkt) : (tgl || wkt);
  return {
    id: String(row[0] || ''),
    status: String(row[1] || 'incoming'),
    orderType: String(row[2] || ''),
    customerName: String(row[3] || ''),
    customerPhone: String(row[4] || ''),
    address: String(row[5] || ''),
    pickupBranch: String(row[6] || ''),
    schedule: schedule,
    isPO: String(row[9] || '').toUpperCase() === 'PO',
    paymentMethod: String(row[10] || ''),
    total: Number(row[11] || 0),
    createdAt: String(row[12] || ''),
    cancelReason: String(row[13] || ''),
    items: Array.isArray(items) ? items : [],
    couponCode: String(row[15] || ''),
    discount: Number(row[16] || 0),
    shippingZone: String(row[17] || ''),
    shippingFee: Number(row[18] || 0),
    subtotal: Number(row[19] || 0),
    freeProduct: String(row[20] || '')
  };
}

function createJsonResponse(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

// =====================================================================
// GET: Ambil Pesanan, Laporan, atau Data Toko (Pengaturan)
// =====================================================================
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || '').trim();
  const callback = params.callback || '';

  if (action === 'getStoreData') {
    const sheet = getOrCreateSheet(SHEET_NAMES.SETTINGS, ['Key', 'ValueJSON', 'UpdatedAt']);
    const data = sheet.getDataRange().getValues();
    const result = {};
    for (let i = 1; i < data.length; i++) {
      const k = String(data[i][0] || '').trim();
      if (!k) continue;
      try {
        result[k] = JSON.parse(data[i][1] || 'null');
      } catch (err) {
        result[k] = null;
      }
    }
    return createJsonResponse({ ok: true, data: result }, callback);
  }

  const targetSheetName = String(params.sheet || '').toLowerCase() === 'laporan'
    ? SHEET_NAMES.LAPORAN
    : SHEET_NAMES.ALL;
  const sheet = getOrCreateSheet(targetSheetName, MAIN_HEADERS);
  const rows = sheet.getDataRange().getValues();
  const orders = [];
  for (let i = rows.length - 1; i >= 1; i--) {
    if (!rows[i][0]) continue;
    orders.push(rowToOrder(rows[i]));
  }
  return createJsonResponse({ ok: true, orders: orders }, callback);
}

// =====================================================================
// POST: Tambah Pesanan, Update Status, Hapus, & Simpan Pengaturan
// =====================================================================
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : '{}');
    const action = String(body.action || '').trim();

    if (action === 'addOrder' && body.order) {
      const order = body.order;
      const orderId = String(order.id || '');
      const isPO = isOrderPOFlag(order);
      const mainRow = orderToMainRow(order);

      // 1. Masuk ke sheet Pesanan (semua)
      const allSheet = getOrCreateSheet(SHEET_NAMES.ALL, MAIN_HEADERS);
      if (!rowExistsById(allSheet, orderId)) {
        allSheet.appendRow(mainRow);
      }

      // 2. Masuk ke sheet Laporan (arsip permanen)
      const lapSheet = getOrCreateSheet(SHEET_NAMES.LAPORAN, MAIN_HEADERS);
      if (!rowExistsById(lapSheet, orderId)) {
        lapSheet.appendRow(mainRow);
      }

      // 3. Pisah otomatis ke sheet PO atau Reguler
      if (isPO) {
        const poSheet = getOrCreateSheet(SHEET_NAMES.PO, PO_HEADERS);
        if (!rowExistsById(poSheet, orderId)) {
          poSheet.appendRow(orderToPoRow(order));
        }
        decrementPoQuotas(order);
      } else {
        const regSheet = getOrCreateSheet(SHEET_NAMES.REGULER, MAIN_HEADERS);
        if (!rowExistsById(regSheet, orderId)) {
          regSheet.appendRow(mainRow);
        }
      }

      return createJsonResponse({ ok: true, id: orderId, isPO: isPO });
    }

    if (action === 'updateStatus' && body.id) {
      const id = String(body.id);
      const status = String(body.status || '');
      const reason = String(body.cancelReason || '');
      updateOrderStatusInSheet(SHEET_NAMES.ALL, MAIN_HEADERS, id, status, reason, 2, 14);
      updateOrderStatusInSheet(SHEET_NAMES.LAPORAN, MAIN_HEADERS, id, status, reason, 2, 14);
      updateOrderStatusInSheet(SHEET_NAMES.REGULER, MAIN_HEADERS, id, status, reason, 2, 14);
      updateOrderStatusInSheet(SHEET_NAMES.PO, PO_HEADERS, id, status, reason, 2, 13);
      return createJsonResponse({ ok: true, id: id, status: status });
    }

    if (action === 'deleteOrder' && body.id) {
      const id = String(body.id);
      deleteRowById(SHEET_NAMES.ALL, id);
      deleteRowById(SHEET_NAMES.REGULER, id);
      deleteRowById(SHEET_NAMES.PO, id);
      // Sheet Laporan sengaja tidak dihapus agar arsip tetap aman
      return createJsonResponse({ ok: true, id: id });
    }

    if (action === 'saveStoreData') {
      const sheet = getOrCreateSheet(SHEET_NAMES.SETTINGS, ['Key', 'ValueJSON', 'UpdatedAt']);
      if (body.payload && typeof body.payload === 'object') {
        Object.keys(body.payload).forEach(function(k) {
          upsertSettingRow(sheet, k, body.payload[k]);
        });
      } else if (body.key) {
        upsertSettingRow(sheet, String(body.key), body.value);
      }
      return createJsonResponse({ ok: true });
    }

    return createJsonResponse({ ok: false, error: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return createJsonResponse({ ok: false, error: String(err) });
  }
}

function rowExistsById(sheet, id) {
  if (!id || sheet.getLastRow() < 2) return false;
  const ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === id) return true;
  }
  return false;
}

function updateOrderStatusInSheet(sheetName, headers, id, status, cancelReason, statusCol, reasonCol) {
  const sheet = getOrCreateSheet(sheetName, headers);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === id) {
      sheet.getRange(i + 1, statusCol).setValue(status);
      if (cancelReason) {
        sheet.getRange(i + 1, reasonCol).setValue(cancelReason);
      }
      break;
    }
  }
}

function deleteRowById(sheetName, id) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return;
  const rows = sheet.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][0]) === id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
}

function upsertSettingRow(sheet, key, value) {
  const jsonVal = JSON.stringify(value);
  const nowStr = new Date().toISOString();
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === key) {
      sheet.getRange(i + 1, 2).setValue(jsonVal);
      sheet.getRange(i + 1, 3).setValue(nowStr);
      return;
    }
  }
  sheet.appendRow([key, jsonVal, nowStr]);
}

function decrementPoQuotas(order) {
  if (!order || !Array.isArray(order.items)) return;
  const sheet = getOrCreateSheet(SHEET_NAMES.SETTINGS, ['Key', 'ValueJSON', 'UpdatedAt']);
  const rows = sheet.getDataRange().getValues();
  let menuRowIdx = -1;
  let menuItems = null;

  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === 'menuItems') {
      menuRowIdx = i;
      try {
        menuItems = JSON.parse(rows[i][1] || '[]');
      } catch (e) {
        menuItems = null;
      }
      break;
    }
  }
  if (!Array.isArray(menuItems) || menuRowIdx === -1) return;

  let changed = false;
  order.items.forEach(function(it) {
    const qty = Number(it.qty || 1);
    const matched = menuItems.find(function(m) {
      return (it.menuId && String(m.id) === String(it.menuId)) ||
             String(m.name || '').toLowerCase() === String(it.name || '').replace(/^\[PO\]\s*/i, '').trim().toLowerCase();
    });
    if (matched && matched.isPO && Number(matched.poQuota || 0) > 0) {
      matched.poQuota = Math.max(0, Number(matched.poQuota) - qty);
      if (matched.poQuota === 0) {
        matched.available = false;
      }
      changed = true;
    }
  });

  if (changed) {
    sheet.getRange(menuRowIdx + 1, 2).setValue(JSON.stringify(menuItems));
    sheet.getRange(menuRowIdx + 1, 3).setValue(new Date().toISOString());
  }
}