import prisma from "../config/prisma.js";
import {
  contactFields,
  createAccount,
  positiveId,
  roles,
  userFields,
} from "../utils/validation.js";
import { finishPage, readPage, textFilters } from "../utils/pagination.js";
import { listStores } from "../utils/storeList.js";

export async function getDashboard(req, res) {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);

  res.json({ totalUsers, totalStores, totalRatings });
}

export async function createUser(req, res) {
  const body = req.body || {};
  const user = await createAccount(body, body.role ?? "USER");

  res.status(201).json({ user });
}

export async function getUsers(req, res) {
  const page = readPage(req.query);
  const filters = textFilters(req.query, ["name", "email", "address"]);

  if (req.query.role !== undefined) {
    if (!roles.includes(req.query.role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    filters.role = req.query.role;
  }

  const users = await prisma.user.findMany({
    where: { AND: [filters, page.after] },
    orderBy: page.orderBy,
    take: page.take,
    select: userFields,
  });

  res.json(finishPage(users, page));
}

export async function getUserDetails(req, res) {
  const id = positiveId(req.params.userId);

  const user = await prisma.user.findUnique({
    where: { id },
    select: userFields,
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (user.role === "OWNER") {
    const store = await prisma.store.findUnique({
      where: { ownerId: id },
      select: { id: true, name: true },
    });

    user.store = store;
    user.averageRating = null;

    if (store) {
      const result = await prisma.rating.aggregate({
        where: { storeId: store.id },
        _avg: { value: true },
      });

      user.averageRating = result._avg.value;
    }
  }

  res.json({ user });
}

export async function createStore(req, res) {
  const body = req.body || {};
  const data = contactFields(body);

  if (body.ownerId != null) {
    const ownerId = positiveId(body.ownerId);

    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      select: { role: true },
    });

    if (owner?.role !== "OWNER") {
      return res.status(400).json({ message: "Choose a store owner" });
    }

    data.ownerId = ownerId;
  }

  try {
    const store = await prisma.store.create({ data });

    res.status(201).json({ store });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ message: "Owner already has a store" });
    }
    throw error;
  }
}

export async function getStores(req, res) {
  res.json(await listStores(req.query));
}