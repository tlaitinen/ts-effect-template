import * as Effect from "effect/Effect";

import { makeExample, type Example } from "./domain/example.js";

export const exampleProgram = (message: string): Effect.Effect<Example> =>
  Effect.succeed(makeExample(message));
