import express from "express";
import cors from "cors";
import { requestId } from "./middleware/requestId";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";
import studentRoutes from "./routes/students";
import taskRoutes from "./routes/tasks";
import messageRoutes from "./routes/messages";

export const app = express();

app.use(requestId);
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use("/students", studentRoutes);
app.use("/tasks", taskRoutes);
app.use("/messages", messageRoutes);

app.use(errorHandler);

if (require.main === module) {
  const PORT = process.env.PORT ?? 3001;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

