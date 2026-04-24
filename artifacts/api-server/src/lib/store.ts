type ServiceRecord = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number;
  sortOrder: number;
};

type BookingRecord = {
  id: number;
  name: string;
  phone: string;
  serviceId: number;
  serviceName: string;
  date: string;
  time: string;
  originalPrice: number;
  finalPrice: number;
  discountApplied: boolean;
  createdAt: Date;
};

type CreateBookingInput = {
  name: string;
  phone: string;
  serviceId: number;
  date: string;
  time: string;
};

const DISCOUNT_PERCENT = 50;
const hasDatabase = Boolean(process.env["DATABASE_URL"]);

const CATEGORY_ORDER = [
  "Hair Services",
  "Skin Care",
  "Body Care",
  "Nail Services",
  "Makeup",
  "Threading",
  "Extras",
] as const;

const RAW_SERVICES = [
  {
    category: "Hair Services",
    services: [
      ["Hair Cut", 900],
      ["Hair Cut (Senior Stylist)", 1300],
      ["Hair Wash & Blow Dry", 500],
      ["Hair Spa", 1800],
      ["Hair Smoothening", 5000],
      ["Hair Straightening", 6000],
      ["Hair Coloring", 3500],
    ],
  },
  {
    category: "Skin Care",
    services: [
      ["Basic Facial", 1200],
      ["Fruit Facial", 1600],
      ["Gold Facial", 2500],
      ["Diamond Facial", 3500],
      ["Cleanup", 800],
    ],
  },
  {
    category: "Body Care",
    services: [
      ["Full Body Wax", 3000],
      ["Half Arms Wax", 900],
      ["Full Legs Wax", 1500],
      ["Bleach (Face)", 700],
    ],
  },
  {
    category: "Nail Services",
    services: [
      ["Manicure", 1200],
      ["Pedicure", 1500],
      ["Nail Art", 900],
      ["Gel Polish", 1800],
    ],
  },
  {
    category: "Makeup",
    services: [
      ["Light Makeup", 3000],
      ["Party Makeup", 7000],
      ["Bridal Makeup", 20000],
    ],
  },
  {
    category: "Threading",
    services: [
      ["Eyebrow", 100],
      ["Upper Lips", 80],
      ["Full Face", 300],
    ],
  },
  {
    category: "Extras",
    services: [
      ["Head Massage", 800],
      ["Hair Oil Massage", 700],
      ["Saree Draping", 1200],
    ],
  },
] as const;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const memoryServices: ServiceRecord[] = RAW_SERVICES.flatMap((group) =>
  group.services.map(([name, price], index) => ({
    id: memoryServicesId(group.category, name),
    slug: slugify(name),
    name,
    category: group.category,
    price,
    sortOrder: index,
  })),
);

let memoryBookings: BookingRecord[] = [];
let nextBookingId = 1;

function memoryServicesId(category: string, name: string): number {
  let id = 1;

  for (const group of RAW_SERVICES) {
    for (const [serviceName] of group.services) {
      if (group.category === category && serviceName === name) {
        return id;
      }
      id += 1;
    }
  }

  return id;
}

async function loadDbModule(): Promise<{
  db: any;
  servicesTable: any;
  bookingsTable: any;
}> {
  return import("@workspace/db") as unknown as Promise<{
    db: any;
    servicesTable: any;
    bookingsTable: any;
  }>;
}

export function isUsingDatabase(): boolean {
  return hasDatabase;
}

export function getCategoryOrder(): readonly string[] {
  return CATEGORY_ORDER;
}

export async function listServicesRecords(): Promise<ServiceRecord[]> {
  if (!hasDatabase) {
    return memoryServices;
  }

  const [{ db, servicesTable }, { asc }] = await Promise.all([
    loadDbModule(),
    import("drizzle-orm"),
  ]);

  return db
    .select()
    .from(servicesTable)
    .orderBy(asc(servicesTable.sortOrder), asc(servicesTable.id));
}

async function findServiceById(id: number): Promise<ServiceRecord | null> {
  if (!hasDatabase) {
    return memoryServices.find((service) => service.id === id) ?? null;
  }

  const [{ db, servicesTable }, { eq }] = await Promise.all([
    loadDbModule(),
    import("drizzle-orm"),
  ]);

  const rows = await db
    .select()
    .from(servicesTable)
    .where(eq(servicesTable.id, id))
    .limit(1);

  return rows[0] ?? null;
}

async function isFirstTime(phone: string): Promise<boolean> {
  if (!hasDatabase) {
    return !memoryBookings.some((booking) => booking.phone === phone);
  }

  const [{ db, bookingsTable }, { eq }] = await Promise.all([
    loadDbModule(),
    import("drizzle-orm"),
  ]);

  const existing = await db
    .select({ id: bookingsTable.id })
    .from(bookingsTable)
    .where(eq(bookingsTable.phone, phone))
    .limit(1);

  return existing.length === 0;
}

export async function getDiscountForPhone(phone: string): Promise<{
  firstTime: boolean;
  discountPercent: number;
}> {
  const firstTime = await isFirstTime(phone);

  return {
    firstTime,
    discountPercent: firstTime ? DISCOUNT_PERCENT : 0,
  };
}

export async function listBookingRecords(): Promise<BookingRecord[]> {
  if (!hasDatabase) {
    return [...memoryBookings].sort(
      (left, right) => right.createdAt.getTime() - left.createdAt.getTime(),
    );
  }

  const [{ db, bookingsTable }, { desc }] = await Promise.all([
    loadDbModule(),
    import("drizzle-orm"),
  ]);

  return db
    .select()
    .from(bookingsTable)
    .orderBy(desc(bookingsTable.createdAt))
    .limit(100);
}

export async function createBookingRecord(
  input: CreateBookingInput,
): Promise<{
  booking: BookingRecord;
  firstTime: boolean;
}> {
  const service = await findServiceById(input.serviceId);

  if (!service) {
    throw new Error("Service not found");
  }

  const firstTime = await isFirstTime(input.phone);
  const finalPrice = firstTime
    ? Math.round((service.price * (100 - DISCOUNT_PERCENT)) / 100)
    : service.price;

  if (!hasDatabase) {
    const booking: BookingRecord = {
      id: nextBookingId,
      name: input.name,
      phone: input.phone,
      serviceId: input.serviceId,
      serviceName: service.name,
      date: input.date,
      time: input.time,
      originalPrice: service.price,
      finalPrice,
      discountApplied: firstTime,
      createdAt: new Date(),
    };

    nextBookingId += 1;
    memoryBookings = [booking, ...memoryBookings];

    return { booking, firstTime };
  }

  const [{ db, bookingsTable }] = await Promise.all([
    loadDbModule(),
  ]);

  const inserted = await db
    .insert(bookingsTable)
    .values({
      name: input.name,
      phone: input.phone,
      serviceId: input.serviceId,
      serviceName: service.name,
      date: input.date,
      time: input.time,
      originalPrice: service.price,
      finalPrice,
      discountApplied: firstTime,
    })
    .returning();

  return {
    booking: inserted[0]!,
    firstTime,
  };
}

export async function getBookingStatsRecord(): Promise<{
  totalBookings: number;
  uniqueCustomers: number;
  totalRevenue: number;
  firstTimeDiscountsGiven: number;
  topService: string | null;
}> {
  if (!hasDatabase) {
    const topServiceCounts = new Map<string, number>();
    for (const booking of memoryBookings) {
      topServiceCounts.set(
        booking.serviceName,
        (topServiceCounts.get(booking.serviceName) ?? 0) + 1,
      );
    }

    const topService =
      [...topServiceCounts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] ??
      null;

    return {
      totalBookings: memoryBookings.length,
      uniqueCustomers: new Set(memoryBookings.map((booking) => booking.phone)).size,
      totalRevenue: memoryBookings.reduce(
        (sum, booking) => sum + booking.finalPrice,
        0,
      ),
      firstTimeDiscountsGiven: memoryBookings.filter(
        (booking) => booking.discountApplied,
      ).length,
      topService,
    };
  }

  const [{ db, bookingsTable }, { sql }] = await Promise.all([
    loadDbModule(),
    import("drizzle-orm"),
  ]);

  const totalRow = await db
    .select({
      count: sql<number>`cast(count(*) as int)`,
      revenue: sql<number>`cast(coalesce(sum(${bookingsTable.finalPrice}), 0) as int)`,
      discounts:
        sql<number>`cast(coalesce(sum(case when ${bookingsTable.discountApplied} then 1 else 0 end), 0) as int)`,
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

  const summary = totalRow[0]!;

  return {
    totalBookings: summary.count,
    uniqueCustomers: summary.uniques,
    totalRevenue: summary.revenue,
    firstTimeDiscountsGiven: summary.discounts,
    topService: topRow[0]?.name ?? null,
  };
}
