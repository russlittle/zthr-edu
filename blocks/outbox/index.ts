export interface Message {
  id: string;
  kind: string;
  title: string;
  origin: string;
}
export interface Rule {
  id: string;
  when: string;
  project: string;
  active: boolean;
  priority: string;
  origin: string;
}
export interface Run {
  id: string;
  source: string;
  title: string;
  project: string;
  priority: string;
  created: string;
  attempts: number;
  status: 'Queued' | 'Delivered' | 'Failed';
  error?: string;
  task?: string;
}
export interface Bus {
  rules: Rule[];
  runs: Run[];
}
export function emit(data: Bus, event: Message, now: () => number) {
  if (![event.id, event.kind, event.title, event.origin].every((v) => typeof v === 'string' && v.trim()))
    throw Error('Incomplete event');
  for (const rule of data.rules) {
    if (!rule.active || rule.when !== event.kind || rule.origin !== event.origin) continue;
    const id = JSON.stringify([event.origin, event.kind, event.id, rule.id]);
    if (data.runs.some((r) => r.id === id)) continue;
    data.runs.unshift({
      id,
      source: event.kind,
      title: event.title,
      project: rule.project,
      priority: rule.priority,
      created: new Date(now()).toISOString(),
      attempts: 0,
      status: 'Queued',
    });
  }
}
export async function deliver(
  run: Run,
  upsert: (task: Readonly<Pick<Run, 'id' | 'project' | 'title' | 'priority'>>) => Promise<string>,
) {
  if (run.status === 'Delivered') return;
  run.attempts++;
  try {
    const { id, project, title, priority } = run;
    const task = await upsert({ id, project, title, priority });
    if (!task?.trim()) throw Error('Missing acknowledgement');
    run.task = task;
    run.status = 'Delivered';
    delete run.error;
  } catch (e) {
    if (!run.task) {
      run.status = 'Failed';
      run.error = e instanceof Error ? e.message : 'Delivery failed';
    }
  }
}
export function transaction<T extends Bus>(
  locks: Pick<LockManager, 'request'>,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  key: string,
  decode: (raw: string | null) => T,
  change: (data: T) => void,
) {
  return locks.request(key, () => {
    const data = decode(storage.getItem(key));
    const result: unknown = change(data);
    if (result && typeof (result as PromiseLike<unknown>).then === 'function')
      throw Error('Synchronous change required');
    storage.setItem(key, JSON.stringify(data));
  });
}
