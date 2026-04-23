import { motion } from "framer-motion";
import aboutImg from "@/assets/about.png";

export function About() {
  return (
    <section id="about" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-primary/10 rounded-3xl transform -rotate-3 z-0" />
            <img 
              src={aboutImg} 
              alt="Confident Indian woman" 
              className="relative z-10 rounded-2xl w-full max-w-md mx-auto shadow-2xl object-cover aspect-[3/4]"
            />
            
            <div className="absolute -bottom-6 -right-6 md:bottom-10 md:-right-10 bg-card p-6 rounded-2xl shadow-xl z-20 max-w-[200px] border border-border">
              <p className="font-serif text-3xl font-bold text-primary mb-1">50%</p>
              <p className="text-sm text-muted-foreground font-medium">Off your first visit with us.</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col gap-6"
          >
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground">
              Redefining Campus <br/> <span className="text-primary italic">Glamour</span>
            </h2>
            
            <div className="space-y-4 text-lg text-muted-foreground font-light leading-relaxed">
              <p>
                We believe that premium beauty shouldn't require leaving campus or emptying your wallet. Campus Parlour was born from a simple idea: accessible luxury for the modern student.
              </p>
              <p>
                Our stylists are trained in the latest techniques, using only top-tier products. Whether you need a quick touch-up between classes or a full glow-up for formal night, step into our warm, rose-gold sanctuary and let us take care of you.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-8 mt-8">
              <div>
                <h4 className="font-serif text-2xl font-bold text-foreground mb-2">10k+</h4>
                <p className="text-sm text-muted-foreground uppercase tracking-wider">Happy Clients</p>
              </div>
              <div>
                <h4 className="font-serif text-2xl font-bold text-foreground mb-2">Premium</h4>
                <p className="text-sm text-muted-foreground uppercase tracking-wider">Products Only</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
