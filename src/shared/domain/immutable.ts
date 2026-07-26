type Primitive = bigint | boolean | null | number | string | symbol | undefined;

export type ReadonlyDeep<Value> = Value extends Primitive
  ? Value
  : Value extends ReadonlyArray<infer Item>
    ? ReadonlyArray<ReadonlyDeep<Item>>
    : Value extends ReadonlyMap<infer Key, infer Entry>
      ? ReadonlyMap<ReadonlyDeep<Key>, ReadonlyDeep<Entry>>
      : Value extends (...arguments_: ReadonlyArray<never>) => unknown
        ? Value
        : Value extends object
          ? { readonly [Key in keyof Value]: ReadonlyDeep<Value[Key]> }
          : Value;
