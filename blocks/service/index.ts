import { Workflow, type Instance } from '../workflow/index.ts';
import { emit, type Bus } from '../outbox/index.ts';
export interface Desk extends Bus {
  tickets: Instance[];
}
export function service(origin: string, id: () => string, now: () => number) {
  if (!origin.trim()) throw Error('Missing origin');
  const flow = new Workflow(
    {
      name: 'Service',
      start: 'Open',
      final: ['Confirmed'],
      transitions: (
        [
          ['Open', 'Assign', 'Assigned'],
          ['Assigned', 'Resolve', 'Resolved'],
          ['Resolved', 'Confirm', 'Confirmed'],
          ['Resolved', 'Reopen', 'Open'],
          ['Confirmed', 'Reopen', 'Open'],
        ] as const
      ).map(([from, action, to]) => ({ from, action, to, roles: ['operator'] })),
    },
    now,
  );
  function createTicket(data: Desk, actor: string, customer: string, title: string, detail = '') {
    if (!actor.trim() || !customer.trim() || !title.trim()) throw Error('Incomplete request');
    const key = id();
    if (!key.trim() || data.tickets.some((t) => t.id === key)) throw Error('Invalid ticket id');
    const t = flow.start(key, actor, { customer, title, detail });
    emit(data, { id: key, origin, kind: 'Desk · opened', title }, now);
    data.tickets.unshift(t);
    return t;
  }
  function step(data: Desk, key: string, actor: string, action: string, reason: string) {
    const t = data.tickets.find((t) => t.id === key);
    if (!t || !actor.trim() || !reason.trim()) throw Error('Ticket, actor and evidence required');
    flow.act(t, action, actor, ['operator']);
    t.trail.at(-1)!.why = reason;
    if (action === 'Assign') t.data.owner = reason;
    if (action === 'Reopen') delete t.data.owner;
    if (['Resolve', 'Reopen', 'Confirm'].includes(action))
      emit(
        data,
        {
          origin,
          id: JSON.stringify([key, t.trail.length]),
          kind:
            'Desk · ' +
            ({ Resolve: 'resolved', Reopen: 'reopened', Confirm: 'confirmed' } as Record<string, string>)[action],
          title: String(t.data.title),
        },
        now,
      );
  }
  return {
    createTicket,
    step,
    choicesFor: (t: Instance) =>
      flow
        .actions(t, ['operator'])
        .filter((x) => x.ok)
        .map((x) => x.action),
  };
}
