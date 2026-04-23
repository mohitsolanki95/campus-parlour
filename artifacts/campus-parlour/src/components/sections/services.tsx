import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useListServices } from "@workspace/api-client-react";
import { formatINR } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function Services() {
  const { data: categories, isLoading, error } = useListServices();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  if (isLoading) {
    return (
      <section id="services" className="py-24 bg-background/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Skeleton className="h-10 w-48 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || !categories) {
    return (
      <section id="services" className="py-24 bg-background/50">
        <div className="container mx-auto px-4 max-w-2xl">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Failed to load services. Please try again later.</AlertDescription>
          </Alert>
        </div>
      </section>
    );
  }

  // Set initial category once loaded
  if (categories.length > 0 && !activeCategory) {
    setActiveCategory(categories[0].category);
  }

  return (
    <section id="services" className="py-24 bg-background/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            Our <span className="text-primary italic">Services</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            From quick touch-ups to full transformations, explore our menu of premium treatments.
          </p>
        </div>

        {/* Category Nav */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.category}
              onClick={() => setActiveCategory(cat.category)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                activeCategory === cat.category
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-105"
                  : "bg-card text-foreground hover:bg-accent/50 border border-border hover:border-primary/30"
              }`}
            >
              {cat.category}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {categories.map((cat) => {
              if (cat.category !== activeCategory) return null;
              
              return (
                <motion.div
                  key={cat.category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {cat.services.map((service, idx) => (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group bg-card border border-border p-6 rounded-2xl hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 flex flex-col justify-between cursor-default relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      
                      <div className="relative z-10">
                        <h4 className="font-serif text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                          {service.name}
                        </h4>
                        <div className="w-12 h-1 bg-primary/20 rounded-full mb-4 group-hover:w-24 transition-all duration-500" />
                      </div>
                      
                      <div className="relative z-10 flex items-end justify-between mt-6">
                        <p className="text-2xl font-light text-foreground">
                          {formatINR(service.price)}
                        </p>
                        <span className="text-xs text-muted-foreground uppercase tracking-widest group-hover:text-primary transition-colors">
                          Book Now
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
