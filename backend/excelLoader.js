const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const EXCEL_PATH = path.resolve(__dirname, '../AMC_Training_Nomiantion_Plan_Demo.xlsx');
const DB_PATH = path.resolve(__dirname, 'data/db.json');

/**
 * Convert Excel serial date number or string to YYYY-MM-DD.
 */
function formatExcelDate(val) {
  if (val === null || val === undefined || val === '') return '';
  if (typeof val === 'number') {
    const utcDays = Math.floor(val - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  }
  const str = String(val).trim();
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime()) && str.length >= 6) {
    return parsed.toISOString().split('T')[0];
  }
  return str;
}

/**
 * Normalize delivery method to 'Online' or 'Offline'.
 */
function normalizeMethod(val) {
  const s = String(val || '').trim().toLowerCase();
  if (s.includes('online') || s.includes('virtual') || s.includes('webinar')) {
    return 'Online';
  }
  if (s.includes('offline') || s.includes('classroom') || s.includes('in-person')) {
    return 'Offline';
  }
  return val ? String(val).trim() : 'Offline';
}

/**
 * Parse the Excel workbook and return { trainings, nominations }.
 */
function parseWorkbook() {
  if (!fs.existsSync(EXCEL_PATH)) {
    throw new Error(`Excel file not found at ${EXCEL_PATH}`);
  }

  const wb = XLSX.readFile(EXCEL_PATH);
  const trainings = [];
  const seenTrackIds = new Set();

  // 1. Parse 'plan' sheet for training tracks
  const planSheet = wb.Sheets['plan'];
  if (planSheet) {
    const rows = XLSX.utils.sheet_to_json(planSheet, { defval: '' });
    for (const row of rows) {
      const trackId = String(row['TRG No'] || '').trim();
      const courseName = String(row['AMC Training Name'] || '').trim();
      if (!trackId || !courseName) continue;
      if (seenTrackIds.has(trackId)) continue;
      seenTrackIds.add(trackId);

      trainings.push({
        track_id: trackId,
        course_name: courseName,
        vendor: String(row['Vendor'] || 'Unknown').trim() || 'Unknown',
        instructor: String(row['Instructor'] || '').trim(),
        venue: String(row['Venue'] || 'Unknown').trim() || 'Unknown',
        date_from: formatExcelDate(row['Date From']),
        date_to: formatExcelDate(row['Date to']),
        nod: Number(row['NOD']) || 0,
        method: normalizeMethod(row['Method']),
        raw_method: String(row['Method'] || '').trim(),
        timings: String(row['Total Days'] || '').trim(),
        source: 'excel',
      });
    }
  }

  // 2. Parse 'Shortlisted-Nomination-2025-26' sheet for employee nominations
  const nominations = [];
  const nomSheet = wb.Sheets['Shortlisted-Nomination-2025-26'];
  if (nomSheet) {
    const rows = XLSX.utils.sheet_to_json(nomSheet, { defval: '' });
    for (const row of rows) {
      const cpf = String(row['CPF'] || '').trim();
      const name = String(row['NAME'] || '').trim();
      const trackId = String(row['TRG_NO'] || '').trim();
      if (!trackId && !name && !cpf) continue;

      const rawStatus = String(row['Remarks'] || 'Planned').trim();
      let status = 'Planned';
      if (/attend/i.test(rawStatus)) status = 'Attended';
      else if (/cancel/i.test(rawStatus)) status = 'Cancelled';
      else if (/plan/i.test(rawStatus)) status = 'Planned';

      nominations.push({
        id: `${cpf || 'NOCPF'}_${trackId || 'NOTRK'}_${nominations.length + 1}`,
        cpf: cpf || 'N/A',
        name: name || 'Unassigned Nominee',
        designation: String(row['Designation'] || 'N/A').trim() || 'N/A',
        region: String(row['Location'] || 'N/A').trim() || 'N/A',
        track_id: trackId || 'N/A',
        course_name: String(row['Training_Name'] || '').trim(),
        vendor: String(row['Vendor'] || '').trim(),
        venue: String(row['Venue'] || '').trim(),
        date_from: formatExcelDate(row['DateFrom']),
        date_to: formatExcelDate(row['DateTo']),
        status,
        method: normalizeMethod(row['Method']),
        email: String(row['e-mail'] || '').trim(),
        phone: String(row[' Phone'] || row['Phone'] || '').trim(),
      });
    }
  }

  return { trainings, nominations };
}

/**
 * Load persistent DB, seeding from Excel if db.json does not exist.
 */
function loadDatabase() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seeded = parseWorkbook();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
    return seeded;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function saveDatabase(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

module.exports = {
  loadDatabase,
  saveDatabase,
  parseWorkbook,
};
