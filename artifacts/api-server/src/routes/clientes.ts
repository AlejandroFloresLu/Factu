import { Router, type IRouter } from "express";
import { db, clientesTable } from "@workspace/db";
import { eq, ilike, or, sql, desc } from "drizzle-orm";
import {
  ListClientesQueryParams,
  CreateClienteBody,
  GetClienteParams,
  UpdateClienteParams,
  UpdateClienteBody,
  DeleteClienteParams,
  SearchClienteQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/clientes", async (req, res): Promise<void> => {
  const query = ListClientesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { search, page = 1, limit = 5 } = query.data;
  const offset = (page - 1) * limit;

  let baseQuery = db.select().from(clientesTable);

  if (search) {
    baseQuery = baseQuery.where(
      or(
        ilike(clientesTable.firstName, `%${search}%`),
        ilike(clientesTable.lastName, `%${search}%`),
        ilike(clientesTable.identification, `%${search}%`),
        ilike(clientesTable.email, `%${search}%`),
      )
    ) as typeof baseQuery;
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(clientesTable)
    .where(
      search
        ? or(
            ilike(clientesTable.firstName, `%${search}%`),
            ilike(clientesTable.lastName, `%${search}%`),
            ilike(clientesTable.identification, `%${search}%`),
            ilike(clientesTable.email, `%${search}%`),
          )
        : undefined
    );

  const data = await baseQuery.orderBy(desc(clientesTable.createdAt)).limit(limit).offset(offset);

  res.json({
    data: data.map(c => ({
      ...c,
      lastPurchase: c.lastPurchase ? c.lastPurchase.toISOString() : null,
      createdAt: c.createdAt.toISOString(),
    })),
    total: count,
    page,
    limit,
  });
});

router.get("/clientes/search", async (req, res): Promise<void> => {
  const query = SearchClienteQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const [cliente] = await db
    .select()
    .from(clientesTable)
    .where(eq(clientesTable.identification, query.data.identification));

  if (!cliente) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }

  res.json({
    ...cliente,
    lastPurchase: cliente.lastPurchase ? cliente.lastPurchase.toISOString() : null,
    createdAt: cliente.createdAt.toISOString(),
  });
});

router.get("/clientes/:id", async (req, res): Promise<void> => {
  const params = GetClienteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [cliente] = await db.select().from(clientesTable).where(eq(clientesTable.id, params.data.id));
  if (!cliente) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }

  res.json({
    ...cliente,
    lastPurchase: cliente.lastPurchase ? cliente.lastPurchase.toISOString() : null,
    createdAt: cliente.createdAt.toISOString(),
  });
});

router.post("/clientes", async (req, res): Promise<void> => {
  const parsed = CreateClienteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(clientesTable)
    .where(eq(clientesTable.identification, parsed.data.identification));

  if (existing) {
    res.status(400).json({ error: "Ya existe un cliente con esta identificación" });
    return;
  }

  const [cliente] = await db.insert(clientesTable).values(parsed.data).returning();

  res.status(201).json({
    ...cliente,
    lastPurchase: cliente.lastPurchase ? cliente.lastPurchase.toISOString() : null,
    createdAt: cliente.createdAt.toISOString(),
  });
});

router.patch("/clientes/:id", async (req, res): Promise<void> => {
  const params = UpdateClienteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateClienteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [cliente] = await db
    .update(clientesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(clientesTable.id, params.data.id))
    .returning();

  if (!cliente) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }

  res.json({
    ...cliente,
    lastPurchase: cliente.lastPurchase ? cliente.lastPurchase.toISOString() : null,
    createdAt: cliente.createdAt.toISOString(),
  });
});

router.delete("/clientes/:id", async (req, res): Promise<void> => {
  const params = DeleteClienteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [cliente] = await db
    .delete(clientesTable)
    .where(eq(clientesTable.id, params.data.id))
    .returning();

  if (!cliente) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }

  res.sendStatus(204);
});

export default router;
