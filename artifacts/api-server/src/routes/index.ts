import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import clientesRouter from "./clientes";
import productosRouter from "./productos";
import facturasRouter from "./facturas";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(clientesRouter);
router.use(productosRouter);
router.use(facturasRouter);
router.use(dashboardRouter);

export default router;
