import { Router, type IRouter } from "express";
import {
  CheckDiscountQueryParams,
  CheckDiscountResponse,
  CreateBookingBody,
  CreateBookingResponse,
  ListBookingsResponse,
  GetBookingStatsResponse,
} from "@workspace/api-zod";
import {
  createBookingRecord,
  getBookingStatsRecord,
  getDiscountForPhone,
  listBookingRecords,
} from "../lib/store";

const router: IRouter = Router();

router.get("/bookings/check-discount", async (req, res) => {
  const parsed = CheckDiscountQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid phone" });
    return;
  }
  const { firstTime, discountPercent } = await getDiscountForPhone(parsed.data.phone);
  const data = CheckDiscountResponse.parse({
    firstTime,
    discountPercent,
  });
  res.json(data);
});

router.get("/bookings", async (_req, res) => {
  const rows = await listBookingRecords();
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

  let created;
  try {
    created = await createBookingRecord({
      name,
      phone,
      serviceId,
      date,
      time,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Service not found") {
      res.status(404).json({ error: "Service not found" });
      return;
    }

    throw error;
  }

  if (!created) {
    res.status(404).json({ error: "Service not found" });
    return;
  }
  const { booking: b, firstTime } = created;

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
  const stats = await getBookingStatsRecord();
  const data = GetBookingStatsResponse.parse({
    totalBookings: stats.totalBookings,
    uniqueCustomers: stats.uniqueCustomers,
    totalRevenue: stats.totalRevenue,
    firstTimeDiscountsGiven: stats.firstTimeDiscountsGiven,
    topService: stats.topService,
  });
  res.json(data);
});

export default router;
