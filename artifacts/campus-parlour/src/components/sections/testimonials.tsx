import { motion } from "framer-motion";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    id: 1,
    name: "Sneha R.",
    role: "Undergrad, Year 3",
    content: "Honestly the best blowout I've ever had. And the fact that it's right near campus and affordable? Game changer. The rose gold interior is so cute for Instagram too.",
  },
  {
    id: 2,
    name: "Ananya T.",
    role: "Masters Student",
    content: "I got the first-time discount which was amazing! The staff is super professional. My nails still look perfect 3 weeks later.",
  },
  {
    id: 3,
    name: "Meera K.",
    role: "Alumna",
    content: "I still come back here even after graduating. It's that good. Premium products and they really take their time to make you feel pampered.",
  }
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            Campus <span className="text-primary italic">Favorites</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Don't just take our word for it. Here's what our clients have to say.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="bg-card p-8 rounded-3xl border border-border shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 relative group"
            >
              <div className="absolute top-6 right-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="font-serif text-8xl text-primary leading-none">"</span>
              </div>
              
              <div className="flex gap-1 mb-6 text-primary">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              
              <p className="text-foreground/80 font-light leading-relaxed mb-8 relative z-10">
                {t.content}
              </p>
              
              <div className="border-t border-border pt-4">
                <p className="font-medium text-foreground">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
