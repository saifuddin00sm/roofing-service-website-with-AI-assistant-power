import { AppProvider } from "@/components/AppProvider";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { Estimator } from "@/components/Estimator";
import { Materials } from "@/components/Materials";
import { Projects } from "@/components/Projects";
import { Process } from "@/components/Process";
import { InsuranceFinancing } from "@/components/InsuranceFinancing";
import { Testimonials } from "@/components/Testimonials";
import { ServiceArea } from "@/components/ServiceArea";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { BookingModal } from "@/components/BookingModal";
import { ChatWidget } from "@/components/ChatWidget";
import { Toaster } from "@/components/Toaster";
import { MobileActionBar } from "@/components/MobileActionBar";

export default function Home() {
  return (
    <AppProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <Estimator />
        <Materials />
        <Projects />
        <Process />
        <InsuranceFinancing />
        <Testimonials />
        <ServiceArea />
        <Faq />
      </main>
      <Footer />
      <BookingModal />
      <ChatWidget />
      <MobileActionBar />
      <Toaster />
    </AppProvider>
  );
}
