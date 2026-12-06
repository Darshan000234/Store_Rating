function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

export function readPage(query) {
  const {
    sortBy = "name",
    order = "asc",
    limit = "10",
    cursor,
  } = query;


  if (!["name", "email", "address"].includes(sortBy)) {
    invalid("Invalid sort field");
  }

  if (!["asc", "desc"].includes(order)) {
    invalid("Invalid sort order");
  }

  const pageSize = Number(limit);

  if (
    typeof limit !== "string" ||
    !/^\d+$/.test(limit) ||
    pageSize < 1 ||
    pageSize > 50
  ) {
    invalid("Limit must be 1 to 50");
  }

  let after = {};

  if (cursor !== undefined) {
    if (typeof cursor !== "string") {
      invalid("Invalid cursor");
    }

    let last;

    try {
      const text = Buffer.from(cursor, "base64url").toString();
      last = JSON.parse(text);
    } catch {
      invalid("Invalid cursor");
    }

    if (
      !last ||
      last.sortBy !== sortBy ||
      last.order !== order ||
      typeof last.value !== "string" ||
      !Number.isInteger(last.id) ||
      last.id < 1 ||
      last.id > 2147483647
    ) {
      invalid("Invalid cursor");
    }

    const compare = order === "asc" ? "gt" : "lt";

    after = {
      OR: [
        { [sortBy]: { [compare]: last.value } },
        { [sortBy]: last.value, id: { [compare]: last.id } },
      ],
    };
  }

  return {
    sortBy,
    order,
    limit: pageSize,
    after,
    orderBy: [{ [sortBy]: order }, { id: order }],
    take: pageSize + 1,
  };
}

export function textFilters(query, fields) {
  const where = {};

  for (const field of fields) {
    if (query[field] === undefined) continue;

    if (typeof query[field] !== "string") {
      invalid("Invalid filter");
    }

    const value = query[field].trim();

    if (value) {
      where[field] = { contains: value, mode: "insensitive" };
    }
  }

  return where;
}

export function finishPage(rows, page) {
  const items = rows.slice(0, page.limit);
  let nextCursor = null;

  if (rows.length > page.limit) {
    const last = items[items.length - 1];

    const token = {
      sortBy: page.sortBy,
      order: page.order,
      value: last[page.sortBy],
      id: last.id,
    };

    nextCursor = Buffer.from(JSON.stringify(token)).toString("base64url");
  }

  return { items, nextCursor };
}