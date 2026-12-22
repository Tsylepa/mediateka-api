import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { prisma } from "../db/prisma.ts";

// An agent keeps the session cookie between requests, like a browser.
let agent = request.agent(app);

beforeEach(async () => {
  // Sessions and media items are deleted together with their user.
  await prisma.user.deleteMany();

  agent = request.agent(app);
  await agent
    .post("/auth/register")
    .send({ email: "user@example.com", password: "password123" });
});

describe("POST /media", () => {
  it("creates an item with the planned status by default", async () => {
    const res = await agent
      .post("/media")
      .send({ title: "Dune", type: "book" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: "Dune",
      type: "book",
      status: "planned",
      rating: null,
      completedAt: null,
    });
  });

  it("sets the completion date when creating a completed item", async () => {
    await agent
      .post("/media")
      .send({ title: "Dune", type: "book", status: "completed", rating: 5 });

    const item = await prisma.mediaItem.findFirstOrThrow();
    expect(item.completedAt).toBeInstanceOf(Date);
  });

  it("rejects an item without a title", async () => {
    const res = await agent.post("/media").send({ type: "book" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("errors.title");
  });
});

describe("GET /media/:id", () => {
  it("returns an item by id", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.get(`/media/${item.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: item.id, title: "Dune" });
  });

  it("returns 404 for an item that does not exist", async () => {
    const res = await agent.get("/media/999999");

    expect(res.status).toBe(404);
  });
});

describe("PATCH /media/:id", () => {
  it("updates the title of an item", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent
      .patch(`/media/${item.id}`)
      .send({ title: "Dune Messiah" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: "Dune Messiah", type: "book" });
  });

  it("rejects an empty update", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.patch(`/media/${item.id}`).send({});

    expect(res.status).toBe(400);
  });
});

describe("DELETE /media/:id", () => {
  it("deletes an item", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.delete(`/media/${item.id}`);

    expect(res.status).toBe(204);
    expect(await prisma.mediaItem.count()).toBe(0);
  });
});

describe("GET /media", () => {
  it("returns 401 without a session", async () => {
    const res = await request(app).get("/media");

    expect(res.status).toBe(401);
  });

  it("lists the newest items first by default", async () => {
    await agent.post("/media").send({ title: "First", type: "book" });
    await agent.post("/media").send({ title: "Second", type: "book" });
    await agent.post("/media").send({ title: "Third", type: "book" });

    const res = await agent.get("/media");

    expect(res.body).toMatchObject({
      items: [{ title: "Third" }, { title: "Second" }, { title: "First" }],
    });
  });

  it("filters items by status", async () => {
    await agent
      .post("/media")
      .send({ title: "Dune", type: "book", status: "completed" });
    await agent
      .post("/media")
      .send({ title: "Hades", type: "game", status: "planned" });

    const res = await agent.get("/media?status=completed");

    expect(res.body).toMatchObject({
      items: [{ title: "Dune" }],
      totalItems: 1,
    });
  });

  it("returns the requested page with the totals", async () => {
    await agent.post("/media").send({ title: "First", type: "book" });
    await agent.post("/media").send({ title: "Second", type: "book" });
    await agent.post("/media").send({ title: "Third", type: "book" });

    const res = await agent.get("/media?page=2&perPage=2");

    expect(res.body).toMatchObject({
      items: [{ title: "First" }],
      page: 2,
      perPage: 2,
      totalItems: 3,
      totalPages: 2,
    });
  });

  it("rejects an invalid page number", async () => {
    const res = await agent.get("/media?page=0");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("errors.page");
  });
});

describe("GET /media sorted by rating", () => {
  async function listTitles(query: string): Promise<string[]> {
    const res = await agent.get(`/media?${query}`);
    expect(res.status).toBe(200);
    const { items } = res.body as { items: { title: string }[] };
    return items.map(({ title }) => title);
  }

  beforeEach(async () => {
    const items = [
      { title: "Older 3", status: "completed", rating: 3 },
      { title: "Only 5", status: "completed", rating: 5 },
      { title: "Planned", status: "planned" },
      { title: "Newer 3", status: "completed", rating: 3 },
      { title: "Completed unrated", status: "completed" },
      { title: "Only 1", status: "completed", rating: 1 },
    ];
    for (const item of items) {
      await agent.post("/media").send({ ...item, type: "book" });
    }
  });

  it.each(["sort=rating", "sort=rating&order=desc"])(
    "puts the highest ratings first and unrated items last for %s",
    async (query) => {
      expect(await listTitles(query)).toEqual([
        "Only 5",
        "Newer 3",
        "Older 3",
        "Only 1",
        "Completed unrated",
        "Planned",
      ]);
    },
  );

  it("puts the lowest ratings first and unrated items last for order=asc", async () => {
    expect(await listTitles("sort=rating&order=asc")).toEqual([
      "Only 1",
      "Newer 3",
      "Older 3",
      "Only 5",
      "Completed unrated",
      "Planned",
    ]);
  });

  it("sorts the whole filtered list before splitting it into pages", async () => {
    const query = "sort=rating&status=completed&perPage=2";

    expect(await listTitles(`${query}&page=1`)).toEqual(["Only 5", "Newer 3"]);
    expect(await listTitles(`${query}&page=2`)).toEqual(["Older 3", "Only 1"]);
    expect(await listTitles(`${query}&page=3`)).toEqual(["Completed unrated"]);
  });

  it("keeps the totals", async () => {
    const res = await agent.get("/media?sort=rating&perPage=4");

    expect(res.body).toMatchObject({ totalItems: 6, totalPages: 2 });
  });

  it.each([
    ["sort=title", "sort"],
    ["sort=rating&order=up", "order"],
    ["order=desc", "order"],
  ])("rejects %s with an error for %s", async (query, field) => {
    const res = await agent.get(`/media?${query}`);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty(["errors", field]);
  });
});

describe("GET /media filtered by type", () => {
  async function listTitles(query: string): Promise<string[]> {
    const res = await agent.get(`/media?${query}`);
    expect(res.status).toBe(200);
    const { items } = res.body as { items: { title: string }[] };
    return items.map(({ title }) => title);
  }

  beforeEach(async () => {
    const items = [
      { title: "Dune", type: "book", status: "completed", rating: 3 },
      { title: "Hades", type: "game", status: "completed", rating: 5 },
      { title: "Emma", type: "book", status: "planned" },
      { title: "Ulysses", type: "book", status: "completed", rating: 5 },
      { title: "Alien", type: "movie", status: "planned" },
    ];
    for (const item of items) {
      await agent.post("/media").send(item);
    }
  });

  it.each(["type=book", "type=Book", "type=BOOK"])(
    "returns only books, newest first, for %s",
    async (query) => {
      expect(await listTitles(query)).toEqual(["Ulysses", "Emma", "Dune"]);
    },
  );

  it("returns all types without a type", async () => {
    expect(await listTitles("")).toHaveLength(5);
  });

  it("works together with the status filter, sorting and pages", async () => {
    const query = "type=book&status=completed&sort=rating&order=asc&perPage=1";

    expect(await listTitles(`${query}&page=1`)).toEqual(["Dune"]);
    expect(await listTitles(`${query}&page=2`)).toEqual(["Ulysses"]);
    const res = await agent.get(`/media?${query}`);
    expect(res.body).toMatchObject({ totalItems: 2, totalPages: 2 });
  });

  it("returns an empty list when there are no items of the type", async () => {
    const res = await agent.get("/media?type=series");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ items: [], totalItems: 0 });
  });

  it.each([
    "type=podcast",
    "type=",
    "type=%20book",
    "type=book&type=movie",
    "type=book&type=book",
  ])("rejects %s with the list of supported types", async (query) => {
    const res = await agent.get(`/media?${query}`);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty(
      ["errors", "type"],
      ["Type must be one of: book, movie, series, game"],
    );
  });

  it("ignores the type parameter name in another case", async () => {
    expect(await listTitles("Type=book")).toHaveLength(5);
  });

  it("still matches the status with case", async () => {
    const res = await agent.get("/media?status=Completed");

    expect(res.status).toBe(400);
  });
});

describe("another user's items", () => {
  beforeEach(async () => {
    const otherAgent = request.agent(app);
    await otherAgent
      .post("/auth/register")
      .send({ email: "other@example.com", password: "password123" });
    await otherAgent.post("/media").send({ title: "Hades", type: "game" });
  });

  it("returns 404 when reading another user's item", async () => {
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.get(`/media/${item.id}`);

    expect(res.status).toBe(404);
  });

  it("returns 404 and changes nothing when updating another user's item", async () => {
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.patch(`/media/${item.id}`).send({ title: "Mine" });

    expect(res.status).toBe(404);
    expect(await prisma.mediaItem.findFirstOrThrow()).toEqual(item);
  });

  it("returns 404 and keeps the item when deleting another user's item", async () => {
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.delete(`/media/${item.id}`);

    expect(res.status).toBe(404);
    expect(await prisma.mediaItem.count()).toBe(1);
  });

  it("lists only the user's own items", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });

    const res = await agent.get("/media");

    expect(res.body).toMatchObject({
      items: [{ title: "Dune" }],
      totalItems: 1,
    });
  });
});
