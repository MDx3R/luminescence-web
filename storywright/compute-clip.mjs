/**
 * Кадр стори: габарит содержимого с одинаковым полем со всех сторон, без прилипания к (0,0).
 *
 * @param {import('@playwright/test').Page} page
 */
export async function prepareStoryShot(page) {
  const pad = await page.evaluate(() => {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue("--space-4")
      .trim();
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : 16;
  });

  const box = await page.evaluate(() => {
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
      return { minX: 0, minY: 0, maxX: 32, maxY: 32 };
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

    return { minX, minY, maxX, maxY };
  });

  const width = Math.max(1, Math.ceil(box.maxX - box.minX + 2 * pad));
  const height = Math.max(1, Math.ceil(box.maxY - box.minY + 2 * pad));
  const shiftX = pad - box.minX;
  const shiftY = pad - box.minY;

  await page.setViewportSize({
    width: Math.max(width, 64),
    height: Math.max(height, 64),
  });

  await page.evaluate(
    ({ shiftX, shiftY }) => {
      document.documentElement.style.overflow = "hidden";
      document.documentElement.style.background = "var(--bg)";
      document.body.style.margin = "0";
      document.body.style.padding = "0";
      document.body.style.background = "var(--bg)";
      document.body.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
      document.body.style.transformOrigin = "0 0";
    },
    { shiftX, shiftY },
  );

  return { x: 0, y: 0, width, height };
}