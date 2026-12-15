import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';

export type WorkStatus = 'planned' | 'in_progress' | 'blocked' | 'review' | 'verified';

export interface WorkTask {
  readonly task_id: string;
  readonly portfolio: string; // e.g. 'ADN-NURSING-LAUNCH'
  readonly ring_area: 'Canon' | 'Bench' | 'Pathway' | 'Beacon' | 'Ops' | 'Ledger' | 'Pulse';
  readonly title: string;
  readonly owner_id: string;
  readonly status: WorkStatus;
  readonly priority: 'critical' | 'high' | 'normal';
  readonly due_iso: string;
  readonly est_hours: number;
  readonly blocked_by: readonly string[];
  readonly linked_record_ref: string;
}

export function initWorkEngineTables(core: ZthrEduCore): void {
  core.work.exec(`
    CREATE TABLE IF NOT EXISTS work_task (
      task_id TEXT PRIMARY KEY,
      portfolio TEXT NOT NULL,
      ring_area TEXT NOT NULL,
      title TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      due_iso TEXT NOT NULL,
      est_hours INTEGER NOT NULL,
      blocked_by_json TEXT NOT NULL,
      linked_record_ref TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export function createWorkTask(core: ZthrEduCore, ctx: CallerContext, task: Omit<WorkTask, 'task_id'>): WorkTask {
  initWorkEngineTables(core);
  const id = `tsk:${randomUUID().slice(0, 8)}`;
  core.work
    .prepare(
      `INSERT INTO work_task (task_id, portfolio, ring_area, title, owner_id, status, priority, due_iso, est_hours, blocked_by_json, linked_record_ref, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      task.portfolio,
      task.ring_area,
      task.title,
      task.owner_id,
      task.status,
      task.priority,
      task.due_iso,
      task.est_hours,
      JSON.stringify(task.blocked_by),
      task.linked_record_ref,
      new Date().toISOString()
    );
  core.appendWorking(ctx, 'work.task_created', { task_id: id, ring_area: task.ring_area });
  return { ...task, task_id: id };
}

/**
 * Asana-Grade Dependency Gate:
 * Structurally blocks transitioning a task to 'verified' if any upstream blocked_by task is not 'verified'.
 */
export function transitionWorkTask(
  core: ZthrEduCore,
  ctx: CallerContext,
  taskId: string,
  newStatus: WorkStatus
): { ok: boolean; status: WorkStatus; blocking_ids: readonly string[]; reason: string } {
  initWorkEngineTables(core);
  const row = core.work.prepare(`SELECT * FROM work_task WHERE task_id = ?`).get(taskId) as
    | { task_id: string; status: WorkStatus; blocked_by_json: string }
    | undefined;
  if (!row) throw new Error(`404 NOT FOUND: Unknown task ${taskId}`);

  const blockers = JSON.parse(row.blocked_by_json) as string[];
  const openBlockers: string[] = [];
  if (newStatus === 'verified' || newStatus === 'in_progress') {
    for (const bid of blockers) {
      const b = core.work.prepare(`SELECT status FROM work_task WHERE task_id = ?`).get(bid) as { status: WorkStatus } | undefined;
      if (b && b.status !== 'verified') openBlockers.push(bid);
    }
  }

  if (newStatus === 'verified' && openBlockers.length > 0) {
    return {
      ok: false,
      status: row.status,
      blocking_ids: openBlockers,
      reason: `Blocked: cannot verify ${taskId} until upstream dependencies finish (${openBlockers.join(', ')}).`,
    };
  }

  core.work.prepare(`UPDATE work_task SET status = ?, updated_at = ? WHERE task_id = ?`).run(newStatus, new Date().toISOString(), taskId);
  core.appendWorking(ctx, 'work.task_transitioned', { task_id: taskId, new_status: newStatus });
  return {
    ok: true,
    status: newStatus,
    blocking_ids: openBlockers,
    reason: openBlockers.length ? `Moved to ${newStatus} (still waiting on ${openBlockers.join(', ')}).` : `Task ${taskId} -> ${newStatus}.`,
  };
}

export function getPortfolioSummary(core: ZthrEduCore) {
  initWorkEngineTables(core);
  const rows = core.work.prepare(`SELECT * FROM work_task ORDER BY due_iso ASC`).all() as {
    task_id: string;
    portfolio: string;
    ring_area: WorkTask['ring_area'];
    title: string;
    owner_id: string;
    status: WorkStatus;
    priority: WorkTask['priority'];
    due_iso: string;
    est_hours: number;
    blocked_by_json: string;
    linked_record_ref: string;
  }[];

  const tasks: WorkTask[] = rows.map((r) => ({
    task_id: r.task_id,
    portfolio: r.portfolio,
    ring_area: r.ring_area,
    title: r.title,
    owner_id: r.owner_id,
    status: r.status,
    priority: r.priority,
    due_iso: r.due_iso,
    est_hours: r.est_hours,
    blocked_by: JSON.parse(r.blocked_by_json) as string[],
    linked_record_ref: r.linked_record_ref,
  }));

  const workloadByOwner: Record<string, { open_tasks: number; open_hours: number }> = {};
  for (const t of tasks) {
    if (t.status === 'verified') continue;
    const cur = workloadByOwner[t.owner_id] ?? { open_tasks: 0, open_hours: 0 };
    cur.open_tasks += 1;
    cur.open_hours += t.est_hours;
    workloadByOwner[t.owner_id] = cur;
  }

  const verifiedCount = tasks.filter((t) => t.status === 'verified').length;
  return {
    total_tasks: tasks.length,
    verified_count: verifiedCount,
    completion_pct: tasks.length > 0 ? Number(((verifiedCount / tasks.length) * 100).toFixed(1)) : 0,
    workload_by_owner: workloadByOwner,
    tasks,
  };
}
