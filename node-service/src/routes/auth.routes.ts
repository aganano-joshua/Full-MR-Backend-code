import { Router } from "express";
import * as ctrl from "../controllers/auth.controller";

const r = Router();
r.post("/register", ctrl.register);
r.post("/login", ctrl.login);
r.post("/logout", ctrl.logout);
export default r;
