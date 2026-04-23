import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCheckDiscount, useCreateBooking, useListServices, getListBookingsQueryKey, getGetBookingStatsQueryKey, getCheckDiscountQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatINR } from "@/lib/utils";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { PartyPopper, CalendarCheck, Sparkles } from "lucide-react";

// Form Schema
const bookingSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone must be at least 10 digits").max(15, "Phone is too long"),
  serviceId: z.string().min(1, "Please select a service"),
  date: z.string().min(1, "Please select a date"),
  time: z.string().min(1, "Please select a time"),
});

export function Booking() {
  const queryClient = useQueryClient();
  const { data: categories } = useListServices();
  const createBooking = useCreateBooking();
  
  const [successData, setSuccessData] = useState<any>(null);
  const [debouncedPhone, setDebouncedPhone] = useState("");

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      phone: "",
      serviceId: "",
      date: "",
      time: "",
    },
  });

  const phoneValue = form.watch("phone");

  // Debounce phone for discount check
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPhone(phoneValue);
    }, 500);
    return () => clearTimeout(timer);
  }, [phoneValue]);

  const { data: discountData } = useCheckDiscount(
    { phone: debouncedPhone },
    { query: { enabled: debouncedPhone.length >= 10, queryKey: getCheckDiscountQueryKey({ phone: debouncedPhone }) } }
  );

  const onSubmit = async (values: z.infer<typeof bookingSchema>) => {
    try {
      const res = await createBooking.mutateAsync({
        data: {
          name: values.name,
          phone: values.phone,
          serviceId: parseInt(values.serviceId, 10),
          date: values.date,
          time: values.time,
        }
      });
      
      setSuccessData(res);
      
      // Invalidate admin queries
      queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetBookingStatsQueryKey() });
    } catch (error) {
      console.error("Booking failed", error);
    }
  };

  // Get selected service to show price preview
  const selectedServiceId = form.watch("serviceId");
  let selectedServicePreview = null;
  if (selectedServiceId && categories) {
    for (const cat of categories) {
      const s = cat.services.find(s => s.id.toString() === selectedServiceId);
      if (s) {
        selectedServicePreview = s;
        break;
      }
    }
  }

  return (
    <section id="booking" className="py-24 bg-card relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px] translate-x-1/3 translate-y-1/3 pointer-events-none" />

      <div className="container relative z-10 mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            Book your <span className="text-primary italic">Appointment</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Reserve your spot today. Walk-ins are welcome, but appointments get priority.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!successData ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-background border border-border rounded-3xl p-6 md:p-10 shadow-2xl"
            >
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Priya Sharma" {...field} className="bg-background/50" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="9876543210" type="tel" {...field} className="bg-background/50" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {discountData?.firstTime && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: "auto" }}
                      className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-start gap-3"
                    >
                      <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-primary">First-Time Client Discount!</h4>
                        <p className="text-sm text-primary/80">Looks like this is your first booking. You're eligible for {discountData.discountPercent}% off!</p>
                      </div>
                    </motion.div>
                  )}

                  <FormField
                    control={form.control}
                    name="serviceId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Service</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-background/50 h-12">
                              <SelectValue placeholder="Choose what you need..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectGroup key={cat.category}>
                                <SelectLabel className="font-serif text-primary/80 bg-accent/30">{cat.category}</SelectLabel>
                                {cat.services.map((service) => (
                                  <SelectItem key={service.id} value={service.id.toString()}>
                                    {service.name} — {formatINR(service.price)}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {selectedServicePreview && (
                    <div className="bg-card rounded-xl p-4 border border-border flex justify-between items-center">
                      <span className="text-muted-foreground">{selectedServicePreview.name}</span>
                      <div className="text-right">
                        {discountData?.firstTime ? (
                          <>
                            <span className="text-muted-foreground line-through text-sm mr-2">{formatINR(selectedServicePreview.price)}</span>
                            <span className="text-xl font-bold text-primary">{formatINR(selectedServicePreview.price * (1 - discountData.discountPercent/100))}</span>
                          </>
                        ) : (
                          <span className="text-xl font-bold text-foreground">{formatINR(selectedServicePreview.price)}</span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} className="bg-background/50 h-12" min={new Date().toISOString().split('T')[0]} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="time"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} className="bg-background/50 h-12" min="10:00" max="20:00" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg rounded-xl"
                    disabled={createBooking.isPending}
                  >
                    {createBooking.isPending ? "Booking..." : "Confirm Appointment"}
                  </Button>
                </form>
              </Form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-background border-2 border-primary/20 rounded-3xl p-8 md:p-12 shadow-2xl text-center relative overflow-hidden"
            >
              <div className="absolute -top-10 -right-10 text-primary/10">
                <PartyPopper size={150} />
              </div>
              
              <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 relative z-10">
                <CalendarCheck className="h-10 w-10 text-primary" />
              </div>
              
              <h3 className="font-serif text-3xl font-bold text-foreground mb-2">Booking Confirmed!</h3>
              <p className="text-muted-foreground mb-8">{successData.message}</p>

              <Card className="max-w-sm mx-auto bg-card/50 backdrop-blur border-primary/10">
                <CardContent className="p-6 text-left space-y-4">
                  <div className="pb-4 border-b border-border">
                    <p className="text-sm text-muted-foreground mb-1">Service</p>
                    <p className="font-medium">{successData.booking.serviceName}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pb-4 border-b border-border">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Date</p>
                      <p className="font-medium">{successData.booking.date}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Time</p>
                      <p className="font-medium">{successData.booking.time}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-end pt-2">
                    <p className="font-medium">Total</p>
                    <div className="text-right">
                      {successData.booking.discountApplied ? (
                        <>
                          <p className="text-sm text-muted-foreground line-through">{formatINR(successData.booking.originalPrice)}</p>
                          <p className="text-2xl font-bold text-primary">{formatINR(successData.booking.finalPrice)}</p>
                        </>
                      ) : (
                        <p className="text-2xl font-bold text-foreground">{formatINR(successData.booking.finalPrice)}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button 
                variant="outline" 
                className="mt-8 rounded-full"
                onClick={() => {
                  setSuccessData(null);
                  form.reset();
                }}
              >
                Book Another Appointment
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
