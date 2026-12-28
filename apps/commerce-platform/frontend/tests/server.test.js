import assert from "node:assert/strict";
import http from "node:http";
import { once } from "node:events";
import { test } from "node:test";
import { createServer } from "../src/server.js";

test("frontend forwards catalog requests and serves the page", async (t) => {
  const catalog = http.createServer((req, res) => {
    assert.equal(req.url, "/api/products?source=test");
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ products: [{ sku: "test" }] }));
  }).listen(0, "127.0.0.1");
  await once(catalog, "listening");
  t.after(() => catalog.close());

  const frontend = createServer(`http://127.0.0.1:${catalog.address().port}`).listen(0, "127.0.0.1");
  await once(frontend, "listening");
  t.after(() => frontend.close());
  const base = `http://127.0.0.1:${frontend.address().port}`;

  assert.equal((await fetch(`${base}/`)).status, 200);
  const response = await fetch(`${base}/api/products?source=test`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { products: [{ sku: "test" }] });
});
