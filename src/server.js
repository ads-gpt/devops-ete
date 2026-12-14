const { createApp } = require("./app");
const { createMongoStore } = require("./store");

const port = Number(process.env.PORT) || 3000;
const mongoUrl = process.env.MONGO_URL || "mongodb://localhost:27017/notes";

async function main() {
  const store = await createMongoStore(mongoUrl);
  const server = createApp(store).listen(port, () => {
    console.log(`notes service listening on port ${port}`);
  });

  async function shutdown() {
    console.log("shutting down");
    server.close(async () => {
      await store.close();
      process.exit(0);
    });
  }
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((err) => {
  console.error("failed to start:", err.message);
  process.exit(1);
});
