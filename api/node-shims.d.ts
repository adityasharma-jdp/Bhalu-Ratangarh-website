declare module 'node:crypto' {
  export interface Hmac {
    update(data: string, inputEncoding?: string): this;
    digest(encoding: 'hex'): string;
  }
  export interface Hash {
    update(data: string, inputEncoding?: string): this;
    digest(encoding: 'hex'): string;
  }
  export function createHmac(algorithm: string, key: string): Hmac;
  export function createHash(algorithm: string): Hash;
  export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
}

declare var process: {
  env: Record<string, string | undefined>;
};

declare var Buffer: {
  from(value: string, encoding?: string): Uint8Array & { toString(encoding?: string): string };
};
