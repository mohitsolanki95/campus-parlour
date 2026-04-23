import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero.png";

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center pt-16 overflow-hidden">
      {/* Background Image & Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-background/60 dark:bg-background/80 mix-blend-multiply z-10" />
        <img 
          src={heroImg} 
          alt="Luxury Salon Interior" 
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="container relative z-10 mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col gap-6"
        >
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary w-fit backdrop-blur-sm">
            Premium Campus Beauty
          </div>
          
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
            Feel Beautiful. <br/>
            <span className="text-primary italic">Look Confident.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-foreground/80 max-w-lg font-light">
            Luxury treatments at honest prices. The chicest boutique salon right on campus, designed for students and professionals.
          </p>

          <div className="flex items-center gap-4 mt-4">
            <Button size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg shadow-primary/20 hover:scale-105 transition-transform" asChild>
              <a href="#booking">Book Appointment</a>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 rounded-full bg-background/50 backdrop-blur-md border-primary/20 hover:bg-background/80" asChild>
              <a href="#services">View Services</a>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
