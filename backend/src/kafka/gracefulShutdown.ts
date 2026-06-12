import {
  producer
}
from "./producer.js";

const shutdown =
async () => {

  try {

    await producer.disconnect();

    process.exit(0);

  } catch {

    process.exit(1);
  }
};

process.on(
  "SIGTERM",
  shutdown
);

process.on(
  "SIGINT",
  shutdown
);