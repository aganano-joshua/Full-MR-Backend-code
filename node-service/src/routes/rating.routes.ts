import { Router } from "express";
import * as ctrl from "../controllers/rating.controller";
import { requireAuth } from "../auth/middleware";

const r = Router();
r.get("/me", requireAuth, ctrl.myRatings);
r.post("/", requireAuth, ctrl.addOrUpdate);
export default r;
