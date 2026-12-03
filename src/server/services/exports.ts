import { createHash } from "node:crypto";
import {
  buildSnapshot,
  canonicalJson,
  EXPORT_SCHEMA_VERSION,
  type ExportSnapshot,
  exportFileName,
  renderCsv,
  renderJson,
} from "../../domain/export.ts";
import { AppError, conflict, notFound } from "../errors.ts";
import { audit, type Ctx, isoRequired, requireRole, requireUser } from "./common.ts";
import { LINE_COLUMNS, LINE_FROM, type LineRow, toLine } from "./rows.ts";
import { getSession } from "./sessions.ts";
import { getWorkspace } from "./workspace.ts";

export interface ExportRecord {
  id: string;
  sessionId: string;
  kind: "final" | "draft";
  rowCount: number;
  createdAt: string;
  createdByName: string | null;
  sha256: string;
}

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/**
 * Creates an immutable snapshot of the live lines. A "final" export also moves the session
 * from closed to exported in the same transaction, so either both happen or neither does.
 */
export async function createExport(
  ctx: Ctx,
  sessionId: string,
  input: { kind: "final" | "draft"; expectedVersion: number },
): Promise<ExportRecord> {
  requireRole(ctx, "admin");
  // Final export: lock the session row before reading lines. Line/review writes hold FOR SHARE on it until they commit
  // (db trigger lock_session_for_write), so the snapshot includes every committed edit and no edit can slip in
  // between the snapshot and the switch to "exported". Drafts change nothing, so they do not block counting.
  if (input.kind === "final") await ctx.sql.query("SELECT 1 FROM count_sessions WHERE id = $1 FOR UPDATE", [sessionId]);
  const session = await getSession(ctx, sessionId);
  if (session.version !== input.expectedVersion) throw conflict("version_conflict", { current: session });
  if (input.kind === "final" && session.status !== "closed") {
    throw new AppError(409, "session_not_closed", "session_not_closed", { status: session.status });
  }
  if (input.kind === "draft" && session.status === "exported") {
    throw new AppError(409, "session_locked");
  }
  const ws = await getWorkspace(ctx);
  const lines = await ctx.sql.query<LineRow>(`SELECT ${LINE_COLUMNS} FROM ${LINE_FROM} WHERE l.session_id = $1 AND l.deleted_at IS NULL`, [
    sessionId,
  ]);
  const snapshot = buildSnapshot({
    kind: input.kind,
    exportedAt: new Date().toISOString(),
    exportedBy: ctx.me.displayName,
    workspaceName: ws.name,
    session,
    customFields: ws.customFields,
    lines: lines.rows.map(toLine),
  });
  const digest = sha256(canonicalJson(snapshot));
  const r = await ctx.sql.query<{ id: string }>(
    `INSERT INTO export_records (session_id, kind, schema_version, row_count, snapshot, snapshot_sha256, created_by)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, ih_current_user_id()) RETURNING id`,
    [sessionId, input.kind, EXPORT_SCHEMA_VERSION, snapshot.lines.length, JSON.stringify(snapshot), digest],
  );
  const id = r.rows[0]?.id as string;
  if (input.kind === "final") {
    const u = await ctx.sql.query("UPDATE count_sessions SET status = 'exported' WHERE id = $1 AND version = $2 AND status = 'closed'", [
      sessionId,
      input.expectedVersion,
    ]);
    if (u.rowCount === 0) throw conflict("version_conflict");
  }
  await audit(
    ctx,
    "export.create",
    { type: "export", id, sessionId },
    {
      kind: input.kind,
      rows: snapshot.lines.length,
      snapshot_sha256: digest,
    },
  );
  return (await listExports(ctx, sessionId)).find((e) => e.id === id) as ExportRecord;
}

export async function listExports(ctx: Ctx, sessionId: string): Promise<ExportRecord[]> {
  requireUser(ctx);
  const r = await ctx.sql.query<{
    id: string;
    session_id: string;
    kind: "final" | "draft";
    row_count: number;
    created_at: unknown;
    created_by_name: string | null;
    snapshot_sha256: string;
  }>(
    `SELECT e.id, e.session_id, e.kind, e.row_count, e.created_at, u.display_name AS created_by_name, e.snapshot_sha256
       FROM export_records e LEFT JOIN user_directory u ON u.id = e.created_by
      WHERE e.session_id = $1 ORDER BY e.created_at DESC`,
    [sessionId],
  );
  return r.rows.map((e) => ({
    id: e.id,
    sessionId: e.session_id,
    kind: e.kind,
    rowCount: e.row_count,
    createdAt: isoRequired(e.created_at),
    createdByName: e.created_by_name,
    sha256: e.snapshot_sha256,
  }));
}

/**
 * Renders a stored snapshot. The stored digest is verified first: if the snapshot was altered
 * in the database, the download is refused instead of handing out modified numbers.
 */
export async function renderExport(
  ctx: Ctx,
  exportId: string,
  options: { format: "csv" | "json"; bom: boolean; locale: "ja" | "en" },
): Promise<{ body: string; fileName: string; contentType: string }> {
  requireUser(ctx);
  const r = await ctx.sql.query<{ snapshot: ExportSnapshot; snapshot_sha256: string; session_id: string; kind: string }>(
    "SELECT snapshot, snapshot_sha256, session_id, kind FROM export_records WHERE id = $1",
    [exportId],
  );
  const row = r.rows[0];
  if (!row) throw notFound("export_not_found");
  if (sha256(canonicalJson(row.snapshot)) !== row.snapshot_sha256) {
    throw new AppError(500, "export_integrity");
  }
  await audit(
    ctx,
    "export.download",
    { type: "export", id: exportId, sessionId: row.session_id },
    {
      format: options.format,
      kind: row.kind,
    },
  );
  if (options.format === "json") {
    return {
      body: renderJson(row.snapshot),
      fileName: exportFileName(row.snapshot, "json"),
      contentType: "application/json; charset=utf-8",
    };
  }
  return {
    body: renderCsv(row.snapshot, { locale: options.locale, bom: options.bom }),
    fileName: exportFileName(row.snapshot, "csv"),
    contentType: "text/csv; charset=utf-8",
  };
}
