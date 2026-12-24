/**
 * When may the page export a photo?
 *
 * Selecting a new file sets `imgSrc` immediately, but the <img> has not decoded
 * that file yet. The export button used to be enabled as soon as `imgSrc` was
 * non-null, so clicking "Crop & Download" during that window drew the previous
 * photo (or nothing) into the canvas: the user downloaded a photo they had
 * already replaced. The page now keeps an explicit `imgReady` flag, cleared on
 * file selection and set again by the image's onLoad handler.
 *
 * Kept as a pure function so the rule can be tested without a browser.
 */
export type ExportGate = {
  hasPhoto: boolean;
  ready: boolean;
  busy: boolean;
};

export function canExport({ hasPhoto, ready, busy }: ExportGate): boolean {
  return hasPhoto && ready && !busy;
}
