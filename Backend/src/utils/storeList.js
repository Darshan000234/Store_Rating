import prisma from "../config/prisma.js";
import { finishPage, readPage, textFilters } from "./pagination.js";

export async function listStores(query, userId) {
  const page = readPage(query);
  const filters = textFilters(query, ["name", "email", "address"]);

  const select = {
    id: true,
    name: true,
    email: true,
    address: true,
  };

  if (userId !== undefined) {
    select.ratings = {
      where: { userId },
      select: { value: true },
    };
  }

  const rows = await prisma.store.findMany({
    where: { AND: [filters, page.after] },
    orderBy: page.orderBy,
    take: page.take,
    select,
  });

  const { items, nextCursor } = finishPage(rows, page);

  if (items.length === 0) {
    return { items, nextCursor };
  }

  const storeIds = items.map((store) => store.id);

  const averages = await prisma.rating.groupBy({
    by: ["storeId"],
    where: { storeId: { in: storeIds } },
    _avg: { value: true },
  });

  const averageByStore = new Map(
    averages.map((row) => [row.storeId, row._avg.value])
  );

  const stores = items.map(({ ratings, ...store }) => {
    store.averageRating = averageByStore.get(store.id) ?? null;

    if (userId !== undefined) {
      store.myRating = ratings[0]?.value ?? null;
    }

    return store;
  });

  return { items: stores, nextCursor };
}