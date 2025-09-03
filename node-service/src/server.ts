import app from "./app";
import { connectDB, syncRelational } from "./config/db";
import { env } from "./config/env";

(async () => {
  await connectDB();
  await syncRelational();
  const port = Number(env.PORT || 8080);
  app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });
})();
