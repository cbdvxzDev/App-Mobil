export const groupByDate = <T extends { date: string | Date }>(items: T[]) => {
  const groups: Record<string, T[]> = {};
  items.forEach(item => {
    const d = item.date instanceof Date ? item.date : new Date(item.date);
    const key = d.toISOString().slice(0,10);
    groups[key] = groups[key] || [];
    groups[key].push(item);
  });
  return Object.entries(groups)
    .sort((a,b) => b[0].localeCompare(a[0]))
    .map(([date, list]) => ({ date, list }));
};