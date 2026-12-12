import { errorMessage, send } from "@/lib/api";

export async function postAuth(path: string, body: object): Promise<string | null> {
  const res = await send("POST", path, body);
  return res.status >= 200 && res.status < 300 ? null : errorMessage(res);
}
