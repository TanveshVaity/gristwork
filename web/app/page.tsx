import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1080px] px-8">
        <Hero />
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
