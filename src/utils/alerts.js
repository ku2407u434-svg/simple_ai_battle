function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function classifyVisitAlerts(visits = [], todayStr = new Date().toISOString().slice(0, 10)) {
  const soonCutoff = addDays(todayStr, 2);
  const urgent = [];
  const overdue = [];
  const dueSoon = [];
  const seenIds = new Set();

  for (const visit of visits) {
    if (visit.followUpDone) continue;

    if (visit.urgent) {
      urgent.push(visit);
      seenIds.add(visit.id);
    }

    if (visit.followUpDate) {
      if (visit.followUpDate < todayStr) {
        overdue.push(visit);
        seenIds.add(visit.id);
      } else if (visit.followUpDate <= soonCutoff) {
        dueSoon.push(visit);
        seenIds.add(visit.id);
      }
    }
  }

  return {
    urgent,
    overdue,
    dueSoon,
    totalAlerts: seenIds.size,
  };
}
