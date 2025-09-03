import { Router } from "express";
import * as ctrl from "../controllers/movie.controller";
import { requireAuth } from "../auth/middleware";

const r = Router();
r.get("/", requireAuth, ctrl.list);
r.get("/:id", requireAuth, ctrl.getById);
export default r;
