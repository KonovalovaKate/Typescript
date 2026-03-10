type DeepReadonly<T> = T extends (infer U)[]
  ? ReadonlyArray<DeepReadonly<U>>
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepRequireReadonly<T> = T extends (infer U)[]
  ? ReadonlyArray<DeepRequireReadonly<U>>
  : T extends object
    ? { readonly [K in keyof T]-?: DeepRequireReadonly<T[K]> }
    : T;

type UpperCaseKeys<T extends object> = {
  [K in keyof T as Uppercase<string & K>]: T[K];
};

type PropertyDescriptorFor<V> = {
  configurable?: boolean;
  enumerable?: boolean;
  get?: () => V;
  set?: (value: V) => void;
  value?: V;
  writable?: boolean;
};

type ObjectToPropertyDescriptor<T extends object> = {
  [K in keyof T]: PropertyDescriptorFor<T[K]>;
};

type Example1 = DeepReadonly<{
  address: { city: string; zip: number };
  name: string;
  tags: string[];
}>;

type Example2 = DeepRequireReadonly<{
  address?: { city?: string; zip?: number };
  name?: string;
}>;

type Example3 = UpperCaseKeys<{ active: boolean; age: number; name: string }>;

type Example4 = ObjectToPropertyDescriptor<{ id: number; label: string }>;
