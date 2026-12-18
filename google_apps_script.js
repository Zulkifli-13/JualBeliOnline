/**
 * Google Apps Script - Bridge Google Sheets (Dapur Nusantara)
 * Mendukung:
 * - Sheet "Pesanan" (operasional aktif di Admin)
 * - Sheet "Laporan" (arsip permanen untuk laporan penjualan)
 * - Kolom lengkap: Kupon Promo, Diskon, Zona Ongkir, Ongkir, & Alasan Pembatalan
 */

const SHEET_PESANAN = 'Pesanan';
const SHEET_LAPORAN = 'Laporan';
const SHEET_PENGATURAN = 'Pengaturan';
const CHUNK_SIZE = 40000; // Aman di bawah batas 50.000 karakter per sel Google Sheets

const HEADERS = [
  'ID Pesanan',        // 1
  'Status',            // 2
  'Tipe Pesanan',      // 3
  'Nama Pemesan',      // 4
  'No. WA',            // 5
  'Alamat',            // 6
  'Cabang Pickup',     // 7
  'Jadwal',            // 8
  'Metode Pembayaran', // 9
  'Total',             // 10
  'Waktu Pesan',       // 11
  'Alasan Pembatalan', // 12
  'Items JSON',        // 13
  'Kode Kupon',        // 14
  'Diskon',            // 15
  'Zona Ongkir',       // 16
  'Ongkir',            // 17
  'Subtotal',          // 18
  'Gratis Produk'      // 19
];

function getOrCreateSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  } else if (sheet.getLastColumn() < HEADERS.length) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  return sheet;
}

function getOrCreateSettingsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_PENGATURAN);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_PENGATURAN);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Key', 'ChunkIndex', 'Value', 'UpdatedAt']);
  }
  return sheet;
}

function setStoreSetting(key, valueObj) {
  const sheet = getOrCreateSettingsSheet();
  const str = JSON.stringify(valueObj);
  const nowStr = new Date().toISOString();

  // Hapus baris lama dengan key yang sama
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = keys.length - 1; i >= 0; i--) {
      if (String(keys[i][0]) === String(key)) {
        sheet.deleteRow(i + 2);
      }
    }
  }

  // Pecah jadi beberapa chunk jika teks panjang (misal ada gambar Base64)
  const totalChunks = Math.max(1, Math.ceil(str.length / CHUNK_SIZE));
  const rows = [];
  for (let c = 0; c < totalChunks; c++) {
    rows.push([String(key), c, str.slice(c * CHUNK_SIZE, (c + 1) * CHUNK_SIZE), nowStr]);
  }
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 4).setValues(rows);
}

function getAllStoreData() {
  const sheet = getOrCreateSettingsSheet();
  const lastRow = sheet.getLastRow();
  const map = {};
  if (lastRow > 1) {
    const values = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
    values.forEach(row => {
      const k = String(row[0] || '');
      const idx = Number(row[1] || 0);
      const val = String(row[2] || '');
      if (!k) return;
      if (!map[k]) map[k] = [];
      map[k][idx] = val;
    });
  }
  const result = {};
  Object.keys(map).forEach(k => {
    try {
      result[k] = JSON.parse(map[k].join(''));
    } catch (err) {
      result[k] = null;
    }
  });
  return result;
}

function rowToOrder(row) {
  let items = [];
  try {
    items = row[12] ? JSON.parse(String(row[12])) : [];
  } catch (err) {
    items = [];
  }
  return {
    id: String(row[0] || ''),
    status: String(row[1] || 'incoming'),
    orderType: String(row[2] || ''),
    customerName: String(row[3] || ''),
    customerPhone: String(row[4] || ''),
    address: String(row[5] || ''),
    pickupBranch: String(row[6] || ''),
    schedule: String(row[7] || ''),
    paymentMethod: String(row[8] || ''),
    total: Number(row[9] || 0),
    createdAt: String(row[10] || ''),
    cancelReason: String(row[11] || ''),
    items: Array.isArray(items) ? items : [],
    couponCode: String(row[13] || ''),
    discount: Number(row[14] || 0),
    shippingZone: String(row[15] || ''),
    shippingFee: Number(row[16] || 0),
    subtotal: Number(row[17] || 0),
    freeProduct: String(row[18] || '')
  };
}

function orderToRow(order) {
  return [
    String(order.id || ''),
    String(order.status || 'incoming'),
    String(order.orderType || ''),
    String(order.customerName || ''),
    String(order.customerPhone || ''),
    String(order.address || ''),
    String(order.pickupBranch || ''),
    String(order.schedule || ''),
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

function upsertOrder(sheet, order) {
  const id = String(order.id || '');
  const rowData = orderToRow(order);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1 && id) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === id) {
        sheet.getRange(i + 2, 1, 1, HEADERS.length).setValues([rowData]);
        return;
      }
    }
  }
  sheet.appendRow(rowData);
}

function updateOrderStatusInSheet(sheet, id, status, cancelReason) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      sheet.getRange(i + 2, 2).setValue(String(status || 'incoming'));
      if (cancelReason !== undefined) {
        sheet.getRange(i + 2, 12).setValue(String(cancelReason || ''));
      }
      return;
    }
  }
}

function deleteOrderInSheet(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(id)) {
      sheet.deleteRow(i + 2);
    }
  }
}

function buildOutput(payload, callback) {
  const json = JSON.stringify(payload);
  if (callback) {
    return ContentService
      .createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const callback = params.callback || '';
  const action = String(params.action || '');

  if (action === 'getStoreData') {
    try {
      const storeData = getAllStoreData();
      return buildOutput({ ok: true, action: 'getStoreData', data: storeData }, callback);
    } catch (err) {
      return buildOutput({ ok: false, error: String(err) }, callback);
    }
  }

  const targetSheetName = String(params.sheet || '').toLowerCase() === 'laporan'
    ? SHEET_LAPORAN
    : SHEET_PESANAN;

  try {
    const sheet = getOrCreateSheet(targetSheetName);
    const lastRow = sheet.getLastRow();
    const orders = [];

    if (lastRow > 1) {
      const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
      for (let i = 0; i < values.length; i++) {
        if (values[i][0]) {
          orders.push(rowToOrder(values[i]));
        }
      }
    }

    return buildOutput({ ok: true, sheet: targetSheetName, orders: orders }, callback);
  } catch (err) {
    return buildOutput({ ok: false, error: String(err) }, callback);
  }
}

function doPost(e) {
  try {
    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const action = String(data.action || '');

    if (action === 'saveStoreData') {
      if (data.key && data.value !== undefined) {
        setStoreSetting(data.key, data.value);
      } else if (data.payload && typeof data.payload === 'object') {
        Object.keys(data.payload).forEach(k => {
          setStoreSetting(k, data.payload[k]);
        });
      }
      return buildOutput({ ok: true, action: 'saveStoreData' });
    }

    const pesananSheet = getOrCreateSheet(SHEET_PESANAN);
    const laporanSheet = getOrCreateSheet(SHEET_LAPORAN);

    if (action === 'addOrder' && data.order) {
      upsertOrder(pesananSheet, data.order);
      upsertOrder(laporanSheet, data.order);
      return buildOutput({ ok: true, action: 'addOrder', id: data.order.id });
    }

    if (action === 'updateStatus' && data.id) {
      updateOrderStatusInSheet(pesananSheet, data.id, data.status, data.cancelReason);
      updateOrderStatusInSheet(laporanSheet, data.id, data.status, data.cancelReason);
      return buildOutput({ ok: true, action: 'updateStatus', id: data.id });
    }

    if (action === 'deleteOrder' && data.id) {
      // Hanya hapus dari sheet Pesanan; arsip di sheet Laporan tetap aman
      deleteOrderInSheet(pesananSheet, data.id);
      return buildOutput({ ok: true, action: 'deleteOrder', id: data.id });
    }

    return buildOutput({ ok: false, error: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return buildOutput({ ok: false, error: String(err) });
  }
}
