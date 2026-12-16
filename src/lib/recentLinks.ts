const STORAGE_KEY = "quicklink-usage";
const MAX_RECENT = 4;

type UsageMap = Record<string, { count: number; last: number }>;

const read = (): UsageMap => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
};

export const recordLinkClick = (linkId: string) => {
  const usage = read();
  const entry = usage[linkId] || { count: 0, last: 0 };
  usage[linkId] = { count: entry.count + 1, last: Date.now() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  } catch {
    /* ignore quota errors */
  }
};

// Returns the ids of the most frequently/recently used links, among the given
// set, ordered best-first. Ties broken by most recent click.
export const getRecentLinkIds = (availableIds: string[]): string[] => {
  const usage = read();
  return availableIds
    .filter((id) => usage[id]?.count)
    .sort((a, b) => {
      const ua = usage[a];
      const ub = usage[b];
      if (ub.count !== ua.count) return ub.count - ua.count;
      return ub.last - ua.last;
    })
    .slice(0, MAX_RECENT);
};
