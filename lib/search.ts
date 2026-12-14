// Fungsi pencarian & filter murni (tanpa React) agar bisa diuji dengan node:test.

export type WorkLike = {
  title: string;
  category: string;
  outputs: string[];
  formats: string[];
  status: string;
  description?: string;
  tags?: string[];
  fileNames?: string[];
};

export type WorkFilters = {
  query?: string;
  category?: string;
  output?: string;
  format?: string;
  status?: string;
};

function norm(value: string): string {
  return value.toLowerCase().trim();
}

/** Semua kata kunci harus cocok (AND) di salah satu field yang dapat dicari. */
export function matchesQuery(haystacks: string[], query: string): boolean {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = norm(haystacks.join(" \n "));
  return terms.every((term) => haystack.includes(term));
}

export function filterWorks<T extends WorkLike>(works: T[], filters: WorkFilters): T[] {
  return works.filter((work) => {
    if (filters.category && work.category !== filters.category) return false;
    if (filters.output && !work.outputs.includes(filters.output)) return false;
    if (filters.format && !work.formats.includes(filters.format)) return false;
    if (filters.status && work.status !== filters.status) return false;
    if (filters.query) {
      const haystacks = [
        work.title,
        work.category,
        work.status,
        work.description ?? "",
        ...work.outputs,
        ...work.formats,
        ...(work.tags ?? []),
        ...(work.fileNames ?? []),
      ];
      if (!matchesQuery(haystacks, filters.query)) return false;
    }
    return true;
  });
}

export type AssetLike = {
  name: string;
  category: string;
  formats: string[];
  rightsStatus: string;
  description?: string;
  tags?: string[];
};

export type AssetFilters = {
  query?: string;
  category?: string;
  format?: string;
  rightsStatus?: string;
};

export function filterAssets<T extends AssetLike>(assets: T[], filters: AssetFilters): T[] {
  return assets.filter((asset) => {
    if (filters.category && asset.category !== filters.category) return false;
    if (filters.format && !asset.formats.includes(filters.format)) return false;
    if (filters.rightsStatus && asset.rightsStatus !== filters.rightsStatus) return false;
    if (filters.query) {
      const haystacks = [
        asset.name,
        asset.category,
        asset.rightsStatus,
        asset.description ?? "",
        ...asset.formats,
        ...(asset.tags ?? []),
      ];
      if (!matchesQuery(haystacks, filters.query)) return false;
    }
    return true;
  });
}

/** Nilai unik terurut untuk opsi filter. */
export function uniqueValues(values: string[][]): string[] {
  return [...new Set(values.flat())].sort((a, b) => a.localeCompare(b, "id"));
}
