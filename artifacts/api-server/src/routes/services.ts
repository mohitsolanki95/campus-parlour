import { Router, type IRouter } from "express";
import { ListServicesResponse } from "@workspace/api-zod";
import { getCategoryOrder, listServicesRecords } from "../lib/store";

const router: IRouter = Router();

router.get("/services", async (_req, res) => {
  const rows = await listServicesRecords();
  const categoryOrder = getCategoryOrder();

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

  const ordered = categoryOrder.filter((c) => grouped.has(c)).map(
    (category) => ({
      category,
      services: grouped.get(category)!,
    }),
  );

  for (const [cat, services] of grouped) {
    if (!categoryOrder.includes(cat)) ordered.push({ category: cat, services });
  }

  const data = ListServicesResponse.parse(ordered);
  res.json(data);
});

export default router;
