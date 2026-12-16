function escapeCsv(val) {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildVisitsCsv(visits = []) {
  const headers = ['Patient', 'Visit Type', 'Urgent', 'Follow-up Date', 'Resolved', 'Worker', 'Summary'];
  const rows = visits.map((v) => [
    escapeCsv(v.patient),
    escapeCsv(v.visitType),
    escapeCsv(v.urgent ? 'Yes' : 'No'),
    escapeCsv(v.followUpDate || ''),
    escapeCsv(v.followUpDone ? 'Yes' : 'No'),
    escapeCsv(v.workerName || ''),
    escapeCsv(v.summary),
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
