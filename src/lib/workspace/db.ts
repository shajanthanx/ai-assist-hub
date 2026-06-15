import { createClient } from "@/lib/supabase/client";
import type { Asset, AssetVersion, Collection } from "./types";

/**
 * Data layer backed by Supabase Postgres (per-user via Row-Level Security).
 * Function names/signatures are preserved from the original IndexedDB layer so
 * the React Query hooks in `hooks.ts` need no changes. Timestamps are stored as
 * `timestamptz` in the DB and exposed as epoch-millis (`number`) in TS — the
 * conversion happens only here, at the boundary.
 */

const MAX_VERSIONS = 50;

function db() {
  return createClient();
}

function ms(iso: string): number {
  return new Date(iso).getTime();
}
function iso(epoch: number): string {
  return new Date(epoch).toISOString();
}

/** Turn a Supabase/PostgREST error into a real Error with a legible message. */
function toError(
  error: { message?: string; code?: string; details?: string; hint?: string } | null,
): Error {
  const e = error ?? {};
  const parts = [e.message || "Supabase request failed"];
  if (e.code) parts.push(`code ${e.code}`);
  if (e.details) parts.push(e.details);
  if (e.hint) parts.push(`hint: ${e.hint}`);
  const err = new Error(parts.join(" — "));
  if (e.code === "42P01") {
    err.message +=
      " · The database tables don't exist yet — run supabase/schema.sql in the Supabase SQL editor.";
  }
  return err;
}

// ---------- row mappers ----------
interface AssetRow {
  id: string;
  type: Asset["type"];
  title: string;
  content: string;
  tags: string[] | null;
  collection_id: string | null;
  folder: string | null;
  created_at: string;
  updated_at: string;
}

function rowToAsset(r: AssetRow): Asset {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    content: r.content,
    tags: r.tags ?? [],
    collectionId: r.collection_id,
    folder: r.folder,
    createdAt: ms(r.created_at),
    updatedAt: ms(r.updated_at),
  };
}

function assetToRow(a: Asset) {
  return {
    id: a.id,
    type: a.type,
    title: a.title,
    content: a.content,
    tags: a.tags,
    collection_id: a.collectionId,
    folder: a.folder,
    created_at: iso(a.createdAt),
    updated_at: iso(a.updatedAt),
  };
}

interface VersionRow {
  id: string;
  asset_id: string;
  content: string;
  title: string;
  created_at: string;
}

function rowToVersion(r: VersionRow): AssetVersion {
  return {
    id: r.id,
    assetId: r.asset_id,
    content: r.content,
    title: r.title,
    createdAt: ms(r.created_at),
  };
}

interface CollectionRow {
  id: string;
  name: string;
  color: string | null;
  created_at: string;
}

function rowToCollection(r: CollectionRow): Collection {
  return {
    id: r.id,
    name: r.name,
    color: r.color ?? undefined,
    createdAt: ms(r.created_at),
  };
}

// ---------- assets ----------
export async function listAssets(): Promise<Asset[]> {
  const { data, error } = await db()
    .from("assets")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw toError(error);
  return (data as AssetRow[]).map(rowToAsset);
}

export async function getAsset(id: string): Promise<Asset | undefined> {
  const { data, error } = await db().from("assets").select("*").eq("id", id).maybeSingle();
  if (error) throw toError(error);
  return data ? rowToAsset(data as AssetRow) : undefined;
}

export async function putAsset(asset: Asset): Promise<void> {
  const { error } = await db().from("assets").upsert(assetToRow(asset));
  if (error) throw toError(error);
}

export async function deleteAsset(id: string): Promise<void> {
  // asset_versions cascade via the FK on delete.
  const { error } = await db().from("assets").delete().eq("id", id);
  if (error) throw toError(error);
}

// ---------- versions ----------
export async function listVersions(assetId: string): Promise<AssetVersion[]> {
  const { data, error } = await db()
    .from("asset_versions")
    .select("*")
    .eq("asset_id", assetId)
    .order("created_at", { ascending: false });
  if (error) throw toError(error);
  return (data as VersionRow[]).map(rowToVersion);
}

export async function addVersion(v: AssetVersion): Promise<void> {
  const { error } = await db()
    .from("asset_versions")
    .insert({
      id: v.id,
      asset_id: v.assetId,
      content: v.content,
      title: v.title,
      created_at: iso(v.createdAt),
    });
  if (error) throw toError(error);

  // Prune oldest beyond MAX_VERSIONS (app-side cap).
  const { data, error: listErr } = await db()
    .from("asset_versions")
    .select("id")
    .eq("asset_id", v.assetId)
    .order("created_at", { ascending: false });
  if (listErr) throw toError(listErr);
  const ids = (data as { id: string }[]).map((r) => r.id);
  if (ids.length > MAX_VERSIONS) {
    const stale = ids.slice(MAX_VERSIONS);
    const { error: delErr } = await db().from("asset_versions").delete().in("id", stale);
    if (delErr) throw toError(delErr);
  }
}

export async function deleteVersion(id: string): Promise<void> {
  const { error } = await db().from("asset_versions").delete().eq("id", id);
  if (error) throw toError(error);
}

// ---------- collections ----------
export async function listCollections(): Promise<Collection[]> {
  const { data, error } = await db()
    .from("collections")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw toError(error);
  return (data as CollectionRow[]).map(rowToCollection);
}

export async function putCollection(c: Collection): Promise<void> {
  const { error } = await db()
    .from("collections")
    .upsert({
      id: c.id,
      name: c.name,
      color: c.color ?? null,
      created_at: iso(c.createdAt),
    });
  if (error) throw toError(error);
}

export async function deleteCollection(id: string): Promise<void> {
  // assets.collection_id is set null via the FK on delete.
  const { error } = await db().from("collections").delete().eq("id", id);
  if (error) throw toError(error);
}

// ---------- local UI prefs (per-browser, not synced) ----------
export async function getMeta<T = unknown>(key: string): Promise<T | undefined> {
  if (typeof window === "undefined") return undefined;
  const raw = window.localStorage.getItem(`aah:${key}`);
  if (raw == null) return undefined;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`aah:${key}`, JSON.stringify(value));
}

export function uid(): string {
  return crypto.randomUUID();
}
