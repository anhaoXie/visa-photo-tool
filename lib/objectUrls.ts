/**
 * Object-URL lifecycle for the crop page.
 *
 * `URL.createObjectURL` returns a handle that keeps the blob alive until it is
 * revoked. The page creates one for every photo the user picks and for the
 * background-removed copy; none of those used to be released, so a few retries
 * left megabytes pinned for the lifetime of the tab.
 *
 * The rule the page actually needs is "only one uploaded photo is displayed at
 * a time", so the registry releases the previous handle when it is replaced.
 * Keeping it here (instead of inline in the component) means the rule can be
 * tested without a browser.
 */

export type UrlFactory = (blob: Blob) => string;

export class ObjectUrlRegistry {
  private current: string | null = null;
  private readonly create: UrlFactory;
  private readonly revoke: (url: string) => void;

  constructor(
    create: UrlFactory = (blob) => URL.createObjectURL(blob),
    revoke: (url: string) => void = (url) => URL.revokeObjectURL(url),
  ) {
    // 不用 TS 的参数属性（constructor(private x)）：Node 的类型剥离不支持它，
    // 而这份文件要能被 `node --test` 直接跑。
    this.create = create;
    this.revoke = revoke;
  }

  /** Create a URL for `blob`, revoking whatever this registry held before. */
  set(blob: Blob): string {
    this.release();
    this.current = this.create(blob);
    return this.current;
  }

  /** Revoke the held URL, if any. Safe to call repeatedly. */
  release(): void {
    if (this.current === null) return;
    const url = this.current;
    this.current = null; // clear first: revoke() must not re-enter with a stale handle
    this.revoke(url);
  }

  get value(): string | null {
    return this.current;
  }
}
