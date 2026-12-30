export const scopes = {
  media: 'Pictures, music, or video',
  docs: 'Documents (resume, bio, notes)',
  all: 'All files and folders',
  projects: 'Projects or applications',
};

export type Scope = keyof typeof scopes;
export type Column = 'name' | 'folder' | 'size' | 'type';
export interface SearchRequest {
  scope: Scope;
  query: string;
  folder?: string;
}

export interface SearchRow {
  id: string;
  name: string;
  folder: string;
  size: string;
  type: string;
  group: Exclude<Scope, 'all'>;
  keywords?: string;
  icon: string;
  action: () => void;
}

function sizeValue(size: string) {
  const value = parseFloat(size);
  if (!Number.isFinite(value)) return -1;
  return /MB$/i.test(size) ? value * 1024 : value;
}

export function searchRows(rows: SearchRow[], request: SearchRequest, matchCase: boolean,
  includeFolders: boolean, column: Column, descending: boolean) {
  const normalize = (text: string) => matchCase ? text : text.toLowerCase();
  const query = normalize(request.query.trim());
  const terms = query === '*.*' ? [] : query.split('*').filter(Boolean);
  const matched = rows.filter(row => {
    if (request.scope !== 'all' && row.group !== request.scope) return false;
    if (request.folder && row.folder !== request.folder) return false;
    const fields = [row.name, row.type, row.keywords ?? ''];
    if (includeFolders) fields.push(row.folder);
    return fields.some(field => {
      const text = normalize(field);
      let offset = 0;
      return terms.every(term => {
        const index = text.indexOf(term, offset);
        offset = index + term.length;
        return index >= 0;
      });
    });
  });
  return matched.sort((a, b) => {
    const order = column === 'size' ? sizeValue(a.size) - sizeValue(b.size)
      : a[column].localeCompare(b[column], undefined, { numeric: true });
    return (order || a.name.localeCompare(b.name)) * (descending ? -1 : 1);
  });
}
