import { card } from "@/lib/styles";

function Step({
  n,
  title,
  text,
  fig,
  children,
}: {
  n: number;
  title: string;
  text: string;
  fig: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-8 border-t border-border py-8 md:grid-cols-2 md:gap-16">
      <div>
        <p className="text-sm text-muted">{n}</p>
        <h3 className="mt-1 text-xl font-medium">{title}</h3>
        <p className="mt-3 max-w-md text-[17px] leading-relaxed text-muted">
          {text}
        </p>
      </div>
      <div>
        {children}
        <p className="mt-3 text-sm text-muted">
          Fig. {n} · {fig}
        </p>
      </div>
    </div>
  );
}

const choice =
  "flex-1 rounded-lg border border-border px-3 py-2.5 text-center text-sm text-muted";
const chosen = "border-2 !border-fg !text-fg font-medium";

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-[72px] pt-16">
      <h2 className="text-3xl font-medium tracking-tight">How it works</h2>
      <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">
        Everything you save to learn goes through the same four steps. Things
        you only want to keep, like tools and cheat sheets, skip all of this and
        go straight to your library.
      </p>
      <div className="mt-12 border-b border-border">
        <Step
          n={1}
          title="Save it"
          text="Paste a link and say whether you want to learn it or just keep it."
          fig="Saving a link"
        >
          <div className={`${card} p-5`}>
            <p className="font-medium">What happens in a TLS handshake?</p>
            <p className="text-sm text-muted">cloudflare.com</p>
            <div className="mt-4 flex gap-3">
              <span className={`${choice} ${chosen}`}>Learn this</span>
              <span className={choice}>Keep as a tool</span>
            </div>
          </div>
        </Step>
        <Step
          n={2}
          title="Plan it"
          text="Write the next small step and pick when you'll do it. You get one reminder at that time."
          fig="Planning the next step"
        >
          <div
            className={`${card} grid grid-cols-[1.6fr_1fr] gap-6 p-5 text-sm`}
          >
            <div>
              <p className="text-muted">Next step</p>
              <p>Read it once, note what client and server agree on</p>
            </div>
            <div>
              <p className="text-muted">When</p>
              <p>On the commute</p>
            </div>
          </div>
        </Step>
        <Step
          n={3}
          title="Work on it"
          text="You can have three things active. If all three are taken, finish one or drop one before starting another."
          fig="Three active slots, all taken"
        >
          <div className={`${card} overflow-hidden text-sm`}>
            <p className="px-4 py-3">System Design Primer: caching</p>
            <p className="border-t border-border px-4 py-3">
              Laravel queues documentation
            </p>
            <p className="border-t border-border bg-lime-soft px-4 py-3">
              What happens in a TLS handshake?
            </p>
          </div>
        </Step>
        <Step
          n={4}
          title="Finish it"
          text="Say how it ended: you learned it, you used it, or you let it go. That's it. If you want, write a takeaway: a few lines in your own words, with the source attached. Proof is optional, and it's the only part you can share."
          fig="Finishing, with optional proof"
        >
          <div className="space-y-3">
            <div className={`${card} p-5`}>
              <p className="text-sm font-medium">How did it end?</p>
              <div className="mt-3 flex gap-3">
                <span className={`${choice} ${chosen}`}>I learned it</span>
                <span className={choice}>I used it</span>
                <span className={choice}>I let it go</span>
              </div>
            </div>
            <div className="rounded-xl border border-dashed border-border bg-card p-5 text-sm">
              <p className="text-muted">Optional takeaway</p>
              <p className="mt-1 font-medium">What TLS adds on top of TCP</p>
              <p className="mt-2 leading-relaxed">
                Before any data is sent, my browser and the server agree on a
                shared key, and the certificate shows I&apos;m talking to the
                real server.
              </p>
              <p className="mt-2 font-mono text-muted">
                Source: cloudflare.com
              </p>
            </div>
          </div>
        </Step>
      </div>
    </section>
  );
}
