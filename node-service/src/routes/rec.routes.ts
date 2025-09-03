// import { Router } from "express";
// import * as ctrl from "../controllers/rec.controller";
// import { requireAuth } from "../auth/middleware";

// const r = Router();
// r.get("/", requireAuth, ctrl.recommend);
// r.get("/similar/:id", requireAuth, ctrl.similarToItem);
// r.post("/train/svd", requireAuth, ctrl.trainSVD);
// // r.post("/train/ncf", requireAuth, ctrl.trainNCF);
// export default r;


import { Router } from "express";
import { requireAuth } from "../auth/middleware";
import * as ctrl from "../controllers/rec.controller";

const r = Router();
r.get("/", requireAuth, ctrl.recommend);

export default r;
