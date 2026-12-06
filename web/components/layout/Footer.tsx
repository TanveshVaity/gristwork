export default function Footer() {
  return (
    <footer className="mt-20 bg-side text-sm text-[#f5f4f1]">
      <div className="mx-auto flex max-w-[1080px] items-center justify-between px-8 py-8">
        <span>Gristwork</span>
        <span className="flex gap-5 underline underline-offset-4">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">GitHub</a>
        </span>
      </div>
    </footer>
  );
}
