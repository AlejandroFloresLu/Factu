import { Router, type IRouter } from "express";
import { db, productosTable } from "@workspace/db";
import { eq, ilike, or, sql, desc, and } from "drizzle-orm";
import {
  ListProductosQueryParams,
  CreateProductoBody,
  UpdateProductoParams,
  UpdateProductoBody,
  DeleteProductoParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const CATEGORY_CODES: Record<string, number> = {
  VUE: 1,
  ALO: 1,
  TRA: 1,
  TOU: 1,
  PAQ: 1,
  CRU: 1,
  SEG: 1,
  ADM: 1,
};

async function generateCode(category: string): Promise<string> {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(productosTable)
    .where(eq(productosTable.category, category));
  const num = (count + 1).toString().padStart(3, "0");
  return `${category}-${num}`;
}

router.get("/productos", async (req, res): Promise<void> => {
  const query = ListProductosQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { search, category, page = 1, limit = 20 } = query.data;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (category && category !== "ALL") {
    conditions.push(eq(productosTable.category, category));
  }
  if (search) {
    conditions.push(
      or(
        ilike(productosTable.description, `%${search}%`),
        ilike(productosTable.code, `%${search}%`),
      )
    );
  }

  const whereClause = conditions.length === 0 ? undefined
    : conditions.length === 1 ? conditions[0]
    : and(...conditions);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(productosTable)
    .where(whereClause);

  const data = await db
    .select()
    .from(productosTable)
    .where(whereClause)
    .orderBy(productosTable.code)
    .limit(limit)
    .offset(offset);

  res.json({
    data: data.map(p => ({
      ...p,
      price: parseFloat(p.price),
      createdAt: p.createdAt.toISOString(),
    })),
    total: count,
    page,
    limit,
  });
});

router.post("/productos", async (req, res): Promise<void> => {
  const parsed = CreateProductoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const code = parsed.data.code || (await generateCode(parsed.data.category));

  const [existing] = await db
    .select()
    .from(productosTable)
    .where(eq(productosTable.code, code));

  if (existing) {
    res.status(400).json({ error: "Ya existe un producto con este código" });
    return;
  }

  const [producto] = await db
    .insert(productosTable)
    .values({ ...parsed.data, code, price: String(parsed.data.price) })
    .returning();

  res.status(201).json({
    ...producto,
    price: parseFloat(producto.price),
    createdAt: producto.createdAt.toISOString(),
  });
});

router.patch("/productos/:id", async (req, res): Promise<void> => {
  const params = UpdateProductoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProductoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.description != null) updateData.description = parsed.data.description;
  if (parsed.data.price != null) updateData.price = String(parsed.data.price);

  const [producto] = await db
    .update(productosTable)
    .set(updateData)
    .where(eq(productosTable.id, params.data.id))
    .returning();

  if (!producto) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }

  res.json({
    ...producto,
    price: parseFloat(producto.price),
    createdAt: producto.createdAt.toISOString(),
  });
});

router.delete("/productos/:id", async (req, res): Promise<void> => {
  const params = DeleteProductoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [producto] = await db
    .delete(productosTable)
    .where(eq(productosTable.id, params.data.id))
    .returning();

  if (!producto) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }

  res.sendStatus(204);
});

export default router;
