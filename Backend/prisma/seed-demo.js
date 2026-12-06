import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const areas = [
  "Aundh",
  "Baner",
  "Kothrud",
  "Shivajinagar",
  "Katraj",
  "Hadapsar",
  "Kharadi",
  "Wakad",
  "Camp",
  "Viman Nagar",
  "Bavdhan",
  "Pashan",
  "Warje",
  "Karve Nagar",
  "Yerawada",
  "Dhankawadi",
  "Erandwane",
  "Kondhwa",
  "Dhayari",
  "Balewadi",
];

async function seed() {
  if (process.env.NODE_ENV === "production")
    throw new Error("Use a development database for demo data.");

  const password = await bcrypt.hash("StoreDemo!2026", 10);

  await prisma.$transaction(
    async (db) => {
      async function account(email, name, role, address) {
        const user = await db.user.upsert({
          where: { email },
          create: { name, email, address, role, password },
          update: {},
        });

        if (user.role !== role)
          throw new Error("Demo email already has a different role: " + email);

        return user;
      }

      await account(
        "admin@store-demo.test",
        "Store Demo Administrator",
        "ADMIN",
        "Central Office, Pune",
      );

      const owner1 = await account(
        "owner01@store-demo.test",
        "Aundh Market Store Owner",
        "OWNER",
        "Aundh, Pune",
      );

      const owner2 = await account(
        "owner02@store-demo.test",
        "Baner Market Store Owner",
        "OWNER",
        "Baner, Pune",
      );

      const users = [];
      const stores = [];

      for (const [index, area] of areas.entries()) {
        const number = String(index + 1).padStart(2, "0");
        const address = index + 1 + " Market Road, " + area + ", Pune";

        const user = await account(
          `user${number}@store-demo.test`,
          area + " Demo Store Customer " + number,
          "USER",
          address,
        );
        users.push(user);

        const email = `store${number}@store-demo.test`;

        let store = await db.store.findFirst({
          where: { email },
          orderBy: { id: "asc" },
        });

        if (!store) {
          const owners = [owner1.id, owner2.id];

          store = await db.store.create({
            data: {
              name: area + " Neighbourhood Market",
              email,
              address,
              ownerId: owners[index] ?? null,
            },
          });
        }

        stores.push(store);
      }

      async function addRating(user, store, value) {
        await db.rating.upsert({
          where: {
            userId_storeId: { userId: user.id, storeId: store.id },
          },
          create: { userId: user.id, storeId: store.id, value },
          update: {},
        });
      }

      for (let i = 0; i < 15; i++) {
        await addRating(users[i], stores[0], (i % 5) + 1);
      }

      for (let i = 1; i < 19; i++) {
        await addRating(users[i], stores[i], (i % 5) + 1);
      }
    },
    { timeout: 60000 },
  );

  console.log("Demo data ready. On a fresh database: 20 stores, 23 accounts and 33 ratings.");
}

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());