import AppMock from "./AppMock";

export default function Hero() {
  return (
    <section className="pt-16">
      <p className="text-muted">
        Everyone has a folder of tutorials they meant to get to.
      </p>
      <h1 className="mt-3 max-w-2xl text-[56px] font-medium leading-[1.08] tracking-[-0.03em]">
        Finish the things you save to learn.
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
        Gristwork is a reading list that only lets you work on three things at a
        time. You plan the rest. When you finish one, you write a line about
        what you learned and can share it with the source attached.
      </p>
      <div className="mt-8 flex items-center gap-7">
        <a
          href="/signup"
          className="rounded-lg bg-lime px-5 py-3.5 text-[15px] font-medium text-[#17201c]"
        >
          Create a free account
        </a>
        <a href="#how" className="underline underline-offset-4">
          See how it works
        </a>
      </div>
      <AppMock />
    </section>
  );
}
