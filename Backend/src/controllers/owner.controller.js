import prisma from "../config/prisma.js";
import { finishPage, readPage, textFilters } from "../utils/pagination.js";

function findStore(ownerId) {
  return prisma.store.findUnique({
    where: { ownerId },
    select: { id: true, name: true },
  });
}

export async function getDashboard(req, res) {
  const store = await findStore(req.user.id);

  if (!store) {
    return res.json({
      store: null,
      averageRating: null,
      ratingCount: 0,
    });
  }

  const result = await prisma.rating.aggregate({
    where: { storeId: store.id },
    _avg: { value: true },
    _count: { _all: true },
  });

  res.json({
    store,
    averageRating: result._avg.value,
    ratingCount: result._count._all,
  });
}

export async function getStoreRatings(req, res) {
  const page = readPage(req.query);
  const filters = textFilters(req.query, ["name", "email", "address"]);
  const store = await findStore(req.user.id);

  if (!store) {
    return res.json({ items: [], nextCursor: null });
  }

  const storeRatings = { storeId: store.id };

  const users = await prisma.user.findMany({
    where: {
      AND: [filters, page.after],
      ratings: { some: storeRatings },
    },
    orderBy: page.orderBy,
    take: page.take,
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      ratings: {
        where: storeRatings,
        select: { value: true, updatedAt: true },
      },
    },
  });

  const { items, nextCursor } = finishPage(users, page);

  const raters = items.map(({ ratings, ...user }) => ({
    ...user,
    rating: ratings[0].value,
    updatedAt: ratings[0].updatedAt,
  }));

  res.json({ items: raters, nextCursor });
}