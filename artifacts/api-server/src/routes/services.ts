import { Router, type IRouter } from "express";
import { db, servicesTable } from "@workspace/db";
import { ListServicesResponse } from "@workspace/api-zod";
import { asc } from "drizzle-orm";

const router: IRouter = Router();

const CATEGORY_ORDER = [
  "Hair Services",
  "Skin Care",
  "Body Care",
  "Nail Services",
  "Makeup",
  "Threading",
  "Extras",
];

router.get("/services", async (_req, res) => {
  const rows = await db
    .select()
    .from(servicesTable)
    .orderBy(asc(servicesTable.sortOrder), asc(servicesTable.id));

  const grouped = new Map<
    string,
    { id: number; slug: string; name: string; price: number; category: string }[]
  >();
  for (const row of rows) {
    if (!grouped.has(row.category)) grouped.set(row.category, []);
    grouped.get(row.category)!.push({
      id: row.id,
      slug: row.slug,
      name: row.name,
      price: row.price,
      category: row.category,
    });
  }

  const ordered = CATEGORY_ORDER.filter((c) => grouped.has(c)).map(
    (category) => ({
      category,
      services: grouped.get(category)!,
    }),
  );

  for (const [cat, services] of grouped) {
    if (!CATEGORY_ORDER.includes(cat)) ordered.push({ category: cat, services });
  }

  const data = ListServicesResponse.parse(ordered);
  res.json(data);
});

export default router;
