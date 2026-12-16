import "dotenv/config";
import { createServer } from "http";
import app from "./app";
import { connectDB } from "./config/database";
import { mountGraphQL } from "./graphql";
import { initializeSocket } from "./socket/socket";

const PORT = Number(process.env.PORT) || 3000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await mountGraphQL(app);

    const httpServer = createServer(app);
    initializeSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
      console.log(`Socket.IO ready on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();
