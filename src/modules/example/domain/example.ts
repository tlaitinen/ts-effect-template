import * as Schema from "effect/Schema";

import type { ReadonlyDeep } from "../../../shared/domain/immutable.js";

export const Example = Schema.Struct({
  message: Schema.NonEmptyTrimmedString,
});

export type Example = Schema.Schema.Type<typeof Example>;

export const makeExample = (message: string): ReadonlyDeep<Example> =>
  Schema.decodeUnknownSync(Example)({ message });
