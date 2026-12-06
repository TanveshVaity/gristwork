import Image from "next/image";
import { Plus } from "lucide-react";
import { btn, card } from "@/lib/styles";

function Slots({ n }: { n: number }) {
  return (
    <span className="flex gap-1">
      {[0, 1, 2].map((i) => (
        <i
          key={i}
          className={`h-[3px] w-6 rounded-full ${i < n ? "bg-fg" : "bg-border"}`}
        />
      ))}
    </span>
  );
}

export default function AppMock() {
  return (
    <div className="relative mx-auto mt-16 max-w-4xl pb-24">
      <div className={`${card} overflow-hidden`}>
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
          {[0, 1, 2].map((i) => (
            <i key={i} className="size-2.5 rounded-full bg-border" />
          ))}
          <span className="ml-2 rounded border border-border px-2 py-0.5 font-mono text-xs">
            gristwork.com/home
          </span>
        </div>
        <div className="flex min-h-[380px]">
          <aside className="w-[180px] shrink-0 bg-side p-5 text-sm text-[#f5f4f1]">
            <div className="mb-6 flex items-center gap-2 text-xs font-semibold">
              <Image
                src="/images/logo-mark-on-dark.svg"
                alt=""
                width={18}
                height={18}
              />{" "}
              Gristwork
            </div>
            <ul className="space-y-4 pt-8 text-xs">
              <li className="flex justify-between">
                Up next <span className="opacity-60">1</span>
              </li>
              <li className="flex justify-between">
                Takeaways <span className="opacity-60">1</span>
              </li>
              <li>Library</li>
            </ul>
          </aside>
          <div className="flex-1 p-7">
            <p className="text-xs text-muted">Thursday, 4 December</p>
            <h3 className="mt-1 text-xl font-medium">Good evening, Emma</h3>
            <div className="mt-5 flex items-center gap-3 text-sm font-medium">
              Active <Slots n={2} />
            </div>
            <div className="mt-3 rounded-lg border border-border text-sm">
              {[
                [
                  "System Design Primer: caching",
                  "write my own cache-aside notes",
                ],
                ["Laravel queues documentation", "build a retry demo"],
              ].map(([t, n], i) => (
                <div
                  key={t}
                  className={`flex items-center justify-between px-3.5 py-2.5 ${i ? "border-t border-border" : ""}`}
                >
                  <div>
                    <p className="text-[13px] font-medium">{t}</p>
                    <p className="text-xs text-muted">Next: {n}</p>
                  </div>
                  {i === 0 && (
                    <div className="flex gap-2">
                      <span className={btn}>Made progress</span>
                      <span className={`${btn} border-fg`}>Finish</span>
                    </div>
                  )}
                </div>
              ))}
              <p className="border-t border-border px-3.5 py-2.5 text-xs text-muted">
                Free slot
              </p>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`${card} absolute -left-6 top-[108px] flex items-center gap-3 px-3.5 py-2.5 shadow-lg`}
      >
        <span className="grid size-7 place-items-center rounded-md bg-border">
          <Plus size={14} />
        </span>
        <div className="text-xs">
          <p className="font-semibold">Saved to learn</p>
          <p className="text-muted">TLS handshake explained</p>
        </div>
      </div>

      <div
        className={`${card} absolute -right-6 bottom-0 w-[360px] p-4 text-[13px] shadow-xl`}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-border text-xs font-semibold">
            EL
          </span>
          <div>
            <p className="font-semibold">Emma Larsson</p>
            <p className="text-xs text-muted">
              Software engineer · posted on LinkedIn
            </p>
          </div>
        </div>
        <p className="mt-3">
          Finished learning how DNS actually finds a website. Here&apos;s how
          I&apos;d explain it.
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-border">
          <div className="bg-bg p-3.5">
            <p className="text-xs text-muted">Takeaway</p>
            <p className="font-semibold">How DNS finds a website</p>
            <p className="text-xs text-muted">Learned from cloudflare.com</p>
          </div>
          <p className="border-t border-border px-3.5 py-2 font-mono text-xs text-muted">
            gristwork.com/emma/how-dns-works
          </p>
        </div>
      </div>
    </div>
  );
}
