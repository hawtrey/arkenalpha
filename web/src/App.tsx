import { ConnectAI } from "@/components/landing/ConnectAI";
import { EventLog } from "@/components/landing/EventLog";
import { Hero } from "@/components/landing/Hero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export default function App() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <EventLog />
        <ConnectAI />
      </main>
      <SiteFooter />
    </>
  );
}
