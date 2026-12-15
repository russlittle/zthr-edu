export interface Version {
  id: string;
  name: string;
  source: string;
  blob: Blob;
  hash: string;
  created: string;
  version: number;
}
export interface Store {
  append(item: Omit<Version, 'version'>): Promise<Version>;
  list(): Promise<Version[]>;
}
export async function digest(blob: Blob) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}
export async function verify(item: Version) {
  if ((await digest(item.blob)) !== item.hash) throw Error('Digest mismatch');
  return item.blob;
}
export function vault(store: Store, id: () => string, now: () => number) {
  async function put(name: string, blob: Blob, source: string) {
    if (!name.trim() || !blob.size) throw Error('Missing file or name');
    return store.append({
      name,
      blob,
      source,
      id: id(),
      created: new Date(now()).toISOString(),
      hash: await digest(blob),
    });
  }
  return {
    put,
    verify,
    list: async () =>
      (await store.list()).slice().sort((a, b) => b.created.localeCompare(a.created) || b.version - a.version),
    restore: async (item: Version) => put(item.name, await verify(item), 'Restored v' + item.version),
  };
}
export function indexedStore(factory: IDBFactory, name: string): Store {
  if (!name.trim()) throw Error('Missing database name');
  const db = new Promise<IDBDatabase>((resolve, reject) => {
    const req = factory.open(name, 1);
    req.onupgradeneeded = () => {
      const s = req.result.createObjectStore('versions', { keyPath: 'id' });
      s.createIndex('name', 'name');
      s.createIndex('version', ['name', 'version'], { unique: true });
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
  async function run<T>(mode: IDBTransactionMode, start: (store: IDBObjectStore, done: (v: T) => void) => void) {
    const conn = await db;
    return new Promise<T>((resolve, reject) => {
      const tx = conn.transaction('versions', mode);
      let result: T;
      tx.onabort = () => reject(tx.error ?? Error('Aborted'));
      tx.oncomplete = () => resolve(result);
      start(tx.objectStore('versions'), (v) => (result = v));
    });
  }
  return {
    append: (item) =>
      run<Version>('readwrite', (s, done) => {
        const q = s.index('name').count(item.name);
        q.onsuccess = () => {
          const row = { ...item, version: q.result + 1 };
          s.add(row);
          done(row);
        };
      }),
    list: () =>
      run<Version[]>('readonly', (s, done) => {
        const q = s.getAll();
        q.onsuccess = () => done(q.result);
      }),
  };
}
