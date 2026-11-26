/**
 * Габарит кадра стори: видимое содержимое storybook-root и порталов,
 * плюс поле из токена --space-4. Обрезка во вьюпорте, без сдвига body.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function computeStoryClip(page) {
  return page.evaluate(() => {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue("--space-4")
      .trim();
    const parsed = Number.parseFloat(raw);
    const pad = Number.isFinite(parsed) ? parsed : 16;

    /** @param {Element} el */
    const isVisible = (el) => {
      if (!(el instanceof HTMLElement)) return false;
      const style = getComputedStyle(el);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number.parseFloat(style.opacity) === 0
      ) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0 || rect.height > 0;
    };

    /** @type {DOMRect[]} */
    const rects = [];

    /** @param {Element} el */
    const add = (el) => {
      if (!isVisible(el)) return;
      rects.push(el.getBoundingClientRect());
    };

    const root = document.getElementById("storybook-root");
    if (root) {
      add(root);
      for (const el of root.querySelectorAll("*")) add(el);
    }

    const portalSelectors = [
      '[role="dialog"]',
      '[role="menu"]',
      '[role="tooltip"]',
      '[data-state="open"]',
    ];
    for (const selector of portalSelectors) {
      for (const el of document.querySelectorAll(selector)) {
        if (root?.contains(el)) continue;
        add(el);
        for (const child of el.querySelectorAll("*")) add(child);
      }
    }

    if (rects.length === 0) {
      return { x: 0, y: 0, width: 64, height: 64 };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const rect of rects) {
      minX = Math.min(minX, rect.left);
      minY = Math.min(minY, rect.top);
      maxX = Math.max(maxX, rect.right);
      maxY = Math.max(maxY, rect.bottom);
    }

    const x = Math.max(0, Math.floor(minX - pad));
    const y = Math.max(0, Math.floor(minY - pad));
    const width = Math.ceil(maxX + pad) - x;
    const height = Math.ceil(maxY + pad) - y;

    return { x, y, width, height };
  });
}

/** @param {import('@playwright/test').Page} page */
export const prepareStoryShot = computeStoryClip;