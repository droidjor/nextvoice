import type {Draft} from "./draft";

export type InternalTake=Draft & {id:string;profile_id:string;alias:string|null;reported:boolean};
export function wallItem(row:InternalTake,viewer:string) {
  return {id:row.id,kind:row.kind,duration_ms:row.duration_ms,alias:row.alias,
    mine:row.profile_id===viewer,reported:row.reported};
}
export type WallItem=ReturnType<typeof wallItem>;

export function validEntry(id:string|null):id is string {
  return !!id && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
}

export function unchanged(file:InternalTake,fresh:InternalTake|undefined) {
  return !!fresh && file.id===fresh.id && file.profile_id===fresh.profile_id &&
    file.revision===fresh.revision && file.kind===fresh.kind && file.size_bytes===fresh.size_bytes;
}
