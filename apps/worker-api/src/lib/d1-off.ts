/**
 * The D1 binding while `ulyah-db` is absent (owner, 20 Oct 2026: storage is R2 only, never D1; the new Cloudflare
 * account has no D1 and none is ever created — docs/R2-DATA-BLUEPRINT.md).
 *
 * Every module that still reads D1 answers 503 "being moved to R2" through `app.onError` instead of crashing the whole
 * Worker, so everything already on R2 (admin login, key pool, translations, stories, media) keeps working while the
 * remaining modules move out one by one (§5).
 */
export class D1OffError extends Error {
  constructor() {
    super("d1_off: this module is being moved from D1 to R2");
    this.name = "D1OffError";
  }
}

const reject = async (): Promise<never> => {
  throw new D1OffError();
};

function statement(): D1PreparedStatement {
  const s = {
    bind: () => s,
    first: reject,
    all: reject,
    run: reject,
    raw: reject,
  };
  return s as unknown as D1PreparedStatement;
}

export const D1_OFF = Symbol.for("ulyah.d1-off");

export function d1Off(): D1Database {
  const db = {
    [D1_OFF]: true,
    prepare: () => statement(),
    batch: reject,
    exec: reject,
    dump: reject,
    withSession: () => db,
  };
  return db as unknown as D1Database;
}

/** True when the Worker has a real D1 binding (an old account during a move), false when it runs on R2 alone. */
export function hasD1(db: D1Database | undefined): boolean {
  return Boolean(db) && !(db as unknown as Record<symbol, unknown>)[D1_OFF];
}

export function isD1Off(err: unknown): boolean {
  return err instanceof D1OffError || (err instanceof Error && err.message.startsWith("d1_off:"));
}
