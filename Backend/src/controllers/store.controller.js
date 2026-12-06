import prisma from "../config/prisma.js";
import { positiveId } from "../utils/validation.js";
import { listStores } from "../utils/storeList.js";

export async function getStores(req, res) {
  const stores = await listStores(req.query, req.user.id);

  res.json(stores);
}

export async function saveRating(req, res) {
  const userId = req.user.id;
  const storeId = positiveId(req.params.storeId);
  const value = req.body?.value;

  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return res.status(400).json({
      message: "Rating must be a whole number from 1 to 5",
    });
  }

  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: { id: true },
  });

  if (!store) {
    return res.status(404).json({ message: "Store not found" });
  }

  const where = { userId_storeId: { userId, storeId } };

  try {
    const rating = await prisma.rating.upsert({
      where,
      create: { userId, storeId, value },
      update: { value },
    });

    res.json({ rating });
  } catch (error) {
    if (error.code !== "P2002") throw error;

    const rating = await prisma.rating.update({
      where,
      data: { value },
    });

    res.json({ rating });
  }
}