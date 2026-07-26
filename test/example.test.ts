import * as Effect from "effect/Effect";
import { describe, expect, it } from "vitest";

import { program } from "../src/app/main.js";

describe("template composition root", () => {
  it("runs the example Effect program", () =>
    Effect.runPromise(program).then((example) => {
      expect(example.message).toBe("replace this example module");
    }));
});
