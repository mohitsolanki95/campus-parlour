import { Router, type IRouter } from "express";
import { db, servicesTable, bookingsTable } from "@workspace/db";
import {
  CheckDiscountQueryParams,
  CheckDiscountResponse,
  CreateBookingBody,
  CreateBookingResponse,
  ListBookingsResponse,
  GetBookingStatsResponse,
} from "@workspace/api-zod";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

const DISCOUNT_PERCENT = 50;

async function isFirstTime(phone: string): Promise<boolean> {
  const existing = await db
    .select({ id: bookingsTable.id })
    .from(bookingsTable)
    .where(eq(bookingsTable.phone, phone))
    .limit(1);
  return existing.length === 0;
}

router.get("/bookings/check-discount", async (req, res) => {
  const parsed = CheckDiscountQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid phone" });
    return;
  }
  const firstTime = await isFirstTime(parsed.data.phone);
  const data = CheckDiscountResponse.parse({
    firstTime,
    discountPercent: firstTime ? DISCOUNT_PERCENT : 0,
  });
  res.json(data);
});

router.get("/bookings", async (_req, res) => {
  const rows = await db
    .select()
    .from(bookingsTable)
    .orderBy(desc(bookingsTable.createdAt))
    .limit(100);
  const data = ListBookingsResponse.parse(
    rows.map((b) => ({
      id: b.id,
      name: b.name,
      phone: b.phone,
      serviceId: b.serviceId,
      serviceName: b.serviceName,
      date: b.date,
      time: b.time,
      originalPrice: b.originalPrice,
      finalPrice: b.finalPrice,
      discountApplied: b.discountApplied,
      createdAt: b.createdAt.toISOString(),
    })),
  );
  res.json(data);
});

router.post("/bookings", async (req, res) => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { name, phone, serviceId, date, time } = parsed.data;

  const svc = await db
    .select()
    .from(servicesTable)
    .where(eq(servicesTable.id, serviceId))
    .limit(1);
  if (svc.length === 0) {
    res.status(404).json({ error: "Service not found" });
    return;
  }
  const service = svc[0]!;
  const original = service.price;
  const firstTime = await isFirstTime(phone);
  const final = firstTime
    ? Math.round((original * (100 - DISCOUNT_PERCENT)) / 100)
    : original;

  const inserted = await db
    .insert(bookingsTable)
    .values({
      name,
      phone,
      serviceId,
      serviceName: service.name,
      date,
      time,
      originalPrice: original,
      finalPrice: final,
      discountApplied: firstTime,
    })
    .returning();
  const b = inserted[0]!;

  const data = CreateBookingResponse.parse({
    success: true,
    booking: {
      id: b.id,
      name: b.name,
      phone: b.phone,
      serviceId: b.serviceId,
      serviceName: b.serviceName,
      date: b.date,
      time: b.time,
      originalPrice: b.originalPrice,
      finalPrice: b.finalPrice,
      discountApplied: b.discountApplied,
      createdAt: b.createdAt.toISOString(),
    },
    message: firstTime
      ? "Congratulations! You got 50% OFF on your first booking."
      : "Your appointment is confirmed.",
  });
  res.json(data);
});

router.get("/bookings/stats", async (_req, res) => {
  const totalRow = await db
    .select({
      count: sql<number>`cast(count(*) as int)`,
      revenue: sql<number>`cast(coalesce(sum(${bookingsTable.finalPrice}), 0) as int)`,
      discounts: sql<number>`cast(coalesce(sum(case when ${bookingsTable.discountApplied} then 1 else 0 end), 0) as int)`,
      uniques: sql<number>`cast(count(distinct ${bookingsTable.phone}) as int)`,
    })
    .from(bookingsTable);

  const topRow = await db
    .select({
      name: bookingsTable.serviceName,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(bookingsTable)
    .groupBy(bookingsTable.serviceName)
    .orderBy(sql`count(*) desc`)
    .limit(1);

  const t = totalRow[0]!;
  const data = GetBookingStatsResponse.parse({
    totalBookings: t.count,
    uniqueCustomers: t.uniques,
    totalRevenue: t.revenue,
    firstTimeDiscountsGiven: t.discounts,
    topService: topRow[0]?.name ?? null,
  });
  res.json(data);
});

export default router;
