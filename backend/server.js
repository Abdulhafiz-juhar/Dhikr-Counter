const path = require("path");
const jsonServer = require("json-server");

const PORT = process.env.PORT || 3000;
// Artificial latency in ms, to test loading states in the UI. Example: DELAY=800 npm start
const DELAY = Number(process.env.DELAY || 0);

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, "db.json"));
const db = router.db; // lowdb instance
const middlewares = jsonServer.defaults(); // logger, static, CORS, no-cache

const now = () => new Date().toISOString();

// Fields the client may never change on update
const PROTECTED_DHIKR = ["id", "userId", "createdAt", "lastCountedAt"];
const PROTECTED_USER = ["id", "createdAt"];

const strip = (obj, keys) => {
  const copy = { ...obj };
  keys.forEach((k) => delete copy[k]);
  return copy;
};

const isNonNegNumber = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;

// Dhikr titles are unique per user, ignoring casing and incidental whitespace.
const hasDhikrTitle = (userId, title, excludeDhikrId) => {
  const normalizedTitle = title.trim().toLowerCase();
  return db
    .get("dhikrs")
    .some(
      (dhikr) =>
        Number(dhikr.userId) === userId &&
        dhikr.id !== excludeDhikrId &&
        dhikr.title.trim().toLowerCase() === normalizedTitle,
    )
    .value();
};

// Returns an error message, or null if valid. `partial` = PATCH (only validate fields present)
function validateDhikr(body, partial) {
  if (!partial || "title" in body) {
    if (typeof body.title !== "string" || body.title.trim() === "") {
      return "title is required and must be a non-empty string";
    }
  }
  for (const field of ["target", "value", "priority"]) {
    if (field in body && !isNonNegNumber(body[field])) {
      return `${field} must be a number >= 0`;
    }
  }
  if ("pinned" in body && typeof body.pinned !== "boolean") {
    return "pinned must be a boolean";
  }
  if (!partial && !("target" in body)) {
    return "target is required";
  }
  return null;
}

function validateUser(body, partial) {
  if (!partial || "name" in body) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      return "name is required and must be a non-empty string";
    }
  }
  return null;
}

const bad = (res, message) => res.status(400).json({ error: message });
const notFound = (res, what) => res.status(404).json({ error: `${what} not found` });

server.use(middlewares);
server.use(jsonServer.bodyParser);

if (DELAY > 0) {
  server.use((req, res, next) => setTimeout(next, DELAY));
}

/* ------------------------------------------------------------------ */
/* Custom action routes                                                */
/* ------------------------------------------------------------------ */

// POST /dhikrs/:id/increment   body (optional): { "by": 3 }
server.post("/dhikrs/:id/increment", (req, res) => {
  const id = Number(req.params.id);
  const dhikr = db.get("dhikrs").find({ id }).value();
  if (!dhikr) return notFound(res, "dhikr");

  const by = req.body && "by" in req.body ? req.body.by : 1;
  if (typeof by !== "number" || !Number.isInteger(by) || by < 1) {
    return bad(res, "by must be a positive integer");
  }

  // Counting changes value, priority (usage ranking) and lastCountedAt. NOT editedAt.
  const updated = db
    .get("dhikrs")
    .find({ id })
    .assign({
      value: dhikr.value + by,
      priority: (dhikr.priority || 0) + by,
      lastCountedAt: now(),
    })
    .write();
  res.json(updated);
});

// POST /dhikrs/:id/reset   sets value back to 0 (priority is kept)
server.post("/dhikrs/:id/reset", (req, res) => {
  const id = Number(req.params.id);
  const dhikr = db.get("dhikrs").find({ id }).value();
  if (!dhikr) return notFound(res, "dhikr");

  const updated = db.get("dhikrs").find({ id }).assign({ value: 0 }).write();
  res.json(updated);
});

/* ------------------------------------------------------------------ */
/* Create / update with timestamps, validation and protected fields    */
/* ------------------------------------------------------------------ */

// POST /users/:userId/dhikrs   (userId comes from the URL, never from the body)
server.post("/users/:userId/dhikrs", (req, res, next) => {
  const userId = Number(req.params.userId);
  if (!db.get("users").find({ id: userId }).value()) return notFound(res, "user");

  const body = req.body || {};
  const error = validateDhikr(body, false);
  if (error) return bad(res, error);
  if (hasDhikrTitle(userId, body.title)) {
    return res.status(409).json({ error: "A dhikr with this title already exists" });
  }

  const ts = now();
  req.body = {
    title: body.title.trim(),
    target: body.target,
    value: "value" in body ? body.value : 0,
    priority: "priority" in body ? body.priority : 0,
    pinned: "pinned" in body ? body.pinned : false,
    createdAt: ts,
    editedAt: ts,
    lastCountedAt: null,
  };
  const nextId = db.get("dhikrs").map("id").max().value() + 1;
  const created = { id: nextId, userId, ...req.body };

  db.get("dhikrs").push(created).write();
  return res.status(201).json(created);
});

// POST /dhikrs   (flat create, userId required in body)
server.post("/dhikrs", (req, res, next) => {
  const body = req.body || {};
  const userId = Number(body.userId);
  if (!db.get("users").find({ id: userId }).value()) {
    return bad(res, "userId is required and must belong to an existing user");
  }
  const error = validateDhikr(body, false);
  if (error) return bad(res, error);
  if (hasDhikrTitle(userId, body.title)) {
    return res.status(409).json({ error: "A dhikr with this title already exists" });
  }

  const ts = now();
  req.body = {
    userId,
    title: body.title.trim(),
    target: body.target,
    value: "value" in body ? body.value : 0,
    priority: "priority" in body ? body.priority : 0,
    pinned: "pinned" in body ? body.pinned : false,
    createdAt: ts,
    editedAt: ts,
    lastCountedAt: null,
  };
  next();
});

// PATCH / PUT /dhikrs/:id
server.use("/dhikrs/:id", (req, res, next) => {
  if (req.method !== "PATCH" && req.method !== "PUT") return next();

  const id = Number(req.params.id);
  const existing = db.get("dhikrs").find({ id }).value();
  if (!existing) return notFound(res, "dhikr");

  const body = strip(req.body || {}, PROTECTED_DHIKR);
  const partial = req.method === "PATCH";
  // For PUT, fall back to the existing title/target so a form that omits them still works
  const candidate = partial ? body : { ...existing, ...body };
  const error = validateDhikr(candidate, partial);
  if (error) return bad(res, error);

  if ("title" in body && hasDhikrTitle(Number(existing.userId), body.title, existing.id)) {
    return res.status(409).json({ error: "A dhikr with this title already exists" });
  }

  if ("title" in body) body.title = body.title.trim();

  req.body = {
    ...(partial ? {} : strip(existing, ["editedAt"])),
    ...body,
    // protected fields always keep their stored values
    id: existing.id,
    userId: existing.userId,
    createdAt: existing.createdAt,
    lastCountedAt: existing.lastCountedAt,
    editedAt: now(),
  };
  next();
});

// POST /users
server.post("/users", (req, res, next) => {
  const body = req.body || {};
  const error = validateUser(body, false);
  if (error) return bad(res, error);

  const ts = now();
  req.body = {
    name: body.name.trim(),
    username: body.username || null,
    email: body.email || null,
    avatar: body.avatar || null,
    settings: {
      theme: "system",
      haptics: true,
      sound: false,
      dailyGoal: 100,
      ...(body.settings || {}),
    },
    createdAt: ts,
    editedAt: ts,
  };
  next();
});

// PATCH / PUT /users/:id
server.use("/users/:id", (req, res, next) => {
  if (req.method !== "PATCH" && req.method !== "PUT") return next();

  const id = Number(req.params.id);
  const existing = db.get("users").find({ id }).value();
  if (!existing) return notFound(res, "user");

  const body = strip(req.body || {}, PROTECTED_USER);
  const partial = req.method === "PATCH";
  const error = validateUser(partial ? body : { ...existing, ...body }, partial);
  if (error) return bad(res, error);

  // Merge settings instead of replacing them, so { settings: { theme: "dark" } } is safe
  if (body.settings && typeof body.settings === "object") {
    body.settings = { ...existing.settings, ...body.settings };
  }

  req.body = {
    ...(partial ? {} : strip(existing, ["editedAt"])),
    ...body,
    id: existing.id,
    createdAt: existing.createdAt,
    editedAt: now(),
  };
  next();
});

// DELETE /users/:id also deletes that user's dhikrs
server.delete("/users/:id", (req, res, next) => {
  const id = Number(req.params.id);
  if (db.get("users").find({ id }).value()) {
    db.get("dhikrs").remove({ userId: id }).write();
  }
  next();
});

/* ------------------------------------------------------------------ */

server.use(router);

server.listen(PORT, () => {
  console.log(`Dhikr API running on http://localhost:${PORT}`);
  console.log(`  GET  /users/1/dhikrs?_sort=pinned,priority&_order=desc,desc`);
  if (DELAY > 0) console.log(`  Artificial delay: ${DELAY}ms`);
});
