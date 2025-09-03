import { Router } from "express";
import { requireAuth } from "../auth/middleware";
import * as ctrl from "../controllers/user.controller";

const r = Router();

// profile
r.get("/me", requireAuth, ctrl.me);

// preferences
r.get("/me/preferences", requireAuth, ctrl.getMyPreferences);
r.put("/me/preferences", requireAuth, ctrl.updateMyPreferences);

export default r;
