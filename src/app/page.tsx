import { Customizer } from "@/components/customizer/customizer";
import { Header } from "@/components/header";
import { QuoteProvider } from "@/components/quotes";
import { About, Catalog, Closing, Footer, Process } from "@/components/sections";
import { Story } from "@/components/story";
import { StudioMotion } from "@/components/studio-motion";

export default function Home() {
  return (
    <QuoteProvider>
      <Header />
      <main id="conteudo">
        <Story />
        <Customizer />
        <Catalog />
        <Process />
        <About />
        <Closing />
      </main>
      <Footer />
      <StudioMotion />
    </QuoteProvider>
  );
}
