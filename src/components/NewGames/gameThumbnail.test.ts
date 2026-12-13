import assert from "node:assert/strict";
import test from "node:test";
import { hasRealGameThumbnail } from "./gameThumbnail.ts";

test("filters the application's no-image placeholder", () => {
  assert.equal(
    hasRealGameThumbnail("https://placehold.co/388x256?text=No+Image"),
    false,
  );
});

test("filters BGG's no-image thumbnail", () => {
  assert.equal(
    hasRealGameThumbnail("https://boardgamegeek.com/image/1657689"),
    false,
  );
});

test("accepts real HTTP and protocol-relative thumbnails", () => {
  assert.equal(
    hasRealGameThumbnail("https://cf.geekdo-images.com/example/pic123.jpg"),
    true,
  );
  assert.equal(
    hasRealGameThumbnail("//cf.geekdo-images.com/example/pic123.jpg"),
    true,
  );
});

test("rejects empty and non-URL thumbnail values", () => {
  assert.equal(hasRealGameThumbnail(" "), false);
  assert.equal(hasRealGameThumbnail("N/A"), false);
  assert.equal(hasRealGameThumbnail("/images/game.jpg"), false);
  assert.equal(hasRealGameThumbnail(null), false);
});
