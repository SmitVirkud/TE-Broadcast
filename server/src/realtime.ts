import type { Response } from "express";
import mongoose from "mongoose";

export type ChangeEvent = {
  collections: string[];
  action: "create" | "update" | "delete" | "sync";
  timestamp: number;
};

type Client = {
  id: number;
  res: Response;
  role: string;
};

const clients = new Set<Client>();
let nextId = 1;
let heartbeatTimer: NodeJS.Timeout | null = null;

function ensureHeartbeat() {
  if (heartbeatTimer) return;
  heartbeatTimer = setInterval(() => {
    for (const client of clients) {
      try {
        client.res.write(`: ping ${Date.now()}\n\n`);
      } catch {
        clients.delete(client);
      }
    }
    if (clients.size === 0 && heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }, 25_000);
}

export function addSseClient(res: Response, role: string): () => void {
  const client: Client = { id: nextId++, res, role };
  clients.add(client);
  ensureHeartbeat();

  // Confirm connection immediately so client marks status "live"
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, timestamp: Date.now() })}\n\n`);

  return () => {
    clients.delete(client);
  };
}

export function broadcastChange(
  collections: string[],
  action: ChangeEvent["action"] = "update",
): void {
  if (clients.size === 0) return;
  const payload: ChangeEvent = {
    collections,
    action,
    timestamp: Date.now(),
  };
  const frame = `event: data-changed\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of clients) {
    try {
      client.res.write(frame);
    } catch {
      clients.delete(client);
    }
  }
}

export function getConnectedClientCount(): number {
  return clients.size;
}

const WATCHED_COLLECTIONS = new Set([
  "students",
  "faculty",
  "subjects",
  "schedule_slots",
  "notices",
  "attendance_records",
  "fee_records",
  "fee_trends",
  "class_files",
  "assignments",
  "submissions",
  "service_requests",
  "checklist_items",
  "review_items",
  "appointments",
  "programs",
  "parent_messages",
  "portal_metrics",
]);

/**
 * Optionally watches MongoDB Change Streams so external updates made in
 * MongoDB Compass / Atlas UI also push to open browsers in real time.
 * Gracefully skips when connected to a standalone mongod without a replica set.
 */
export function startChangeStreamWatcher(): void {
  const db = mongoose.connection.db;
  if (!db) return;

  try {
    const stream = db.watch([], { fullDocument: "default" });
    stream.on("change", (change) => {
      if (!("ns" in change) || !change.ns || !("coll" in change.ns) || !change.ns.coll) return;
      const coll = change.ns.coll;
      if (!WATCHED_COLLECTIONS.has(coll)) return;
      const op = change.operationType;
      const action: ChangeEvent["action"] =
        op === "insert" ? "create" : op === "delete" ? "delete" : "update";
      broadcastChange([coll], action);
    });
    stream.on("error", (err: Error) => {
      // Standalone MongoDB servers don't support change streams; API broadcasts still handle real-time updates
      if (/replica set|changeStream|40573/i.test(err.message)) {
        console.info("[realtime] MongoDB Change Streams unavailable on standalone server; using API event broadcasts.");
      } else {
        console.warn("[realtime] Change stream error:", err.message);
      }
      stream.close().catch(() => {});
    });
    console.info("[realtime] Watching MongoDB Change Streams for live updates.");
  } catch (err) {
    console.info(
      "[realtime] Skipping MongoDB Change Streams:",
      err instanceof Error ? err.message : String(err),
    );
  }
}
