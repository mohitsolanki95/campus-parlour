import { Navbar } from "@/components/layout/navbar";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Services } from "@/components/sections/services";
import { Testimonials } from "@/components/sections/testimonials";
import { Booking } from "@/components/sections/booking";
import { Footer } from "@/components/layout/footer";
import productsImg from "@/assets/products.png";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1">
        <Hero />
        <About />
        
        {/* Banner Break */}
        <section className="relative h-64 md:h-80 overflow-hidden">
          <div className="absolute inset-0 bg-primary/20 mix-blend-multiply z-10" />
          <img 
            src={productsImg} 
            alt="Luxury Beauty Products" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <h2 className="font-serif text-3xl md:text-5xl text-white font-bold text-center px-4 drop-shadow-lg">
              Premium Products.<br/>Flawless Results.
            </h2>
          </div>
        </section>

        <Services />
        <Testimonials />
        <Booking />
      </main>
      
      <Footer />
    </div>
  );
}
