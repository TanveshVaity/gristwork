export type Item = {
  id: number;
  title: string;
  url: string;
  source_name: string | null;
  thumbnail_url: string | null;
  kind: "learn" | "keep";
  status: "up_next" | "active" | "finished" | "let_go" | null;
  next_step: string | null;
  planned_for: string | null;
};

export type ItemDetail = Item & {
  finished_at: string | null;
  description: string | null;
  note: string | null;
  created_at: string;
  started_at: string | null;
  slots_free: number;
};

export type Takeaway = {
  id: number;
  resource_id: number | null;
  body: string;
  source_title: string;
  source_url: string;
  source_host: string | null;
  finished_at: string;
};

export const formatDay = (day: string) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${day}T00:00`));
