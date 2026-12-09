"use client";

import { useEffect } from "react";

function disableElementDragging(root: ParentNode) {
  const images = root.querySelectorAll("img");
  images.forEach((img) => {
    if (img.getAttribute("draggable") !== "false") {
      img.setAttribute("draggable", "false");
    }
    const parentAnchor = img.closest("a");
    if (parentAnchor && parentAnchor.getAttribute("draggable") !== "false") {
      parentAnchor.setAttribute("draggable", "false");
    }
  });
}

function isImageTarget(target: EventTarget | null, clientX?: number, clientY?: number): boolean {
  if (target instanceof Element) {
    if (target.tagName === "IMG" || target.closest("img, picture")) {
      return true;
    }
  }

  if (
    typeof clientX === "number" &&
    typeof clientY === "number" &&
    (clientX !== 0 || clientY !== 0) &&
    typeof document.elementsFromPoint === "function"
  ) {
    const elementsAtPoint = document.elementsFromPoint(clientX, clientY);
    if (elementsAtPoint.some((el) => el.tagName === "IMG")) {
      return true;
    }
  }

  return false;
}

/**
 * Site-wide browser-level image protection:
 * - Marks all existing and dynamically mounted <img> (and image-wrapping <a>) elements `draggable="false"`.
 * - Cancels native `dragstart` events originating on or containing images across all pages & modals.
 * - Suppresses the `contextmenu` ("Save image as..." / long-press save) on images while preserving
 *   normal clicks, gallery opening, slideshow navigation, zooming, scrolling, and text context menus.
 */
export default function ImageProtection() {
  useEffect(() => {
    disableElementDragging(document);

    const handleDragStart = (e: DragEvent) => {
      const target = e.target;
      if (isImageTarget(target, e.clientX, e.clientY)) {
        e.preventDefault();
        return;
      }
      if (target instanceof Element && target.querySelector("img")) {
        e.preventDefault();
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isImageTarget(e.target, e.clientX, e.clientY)) {
        e.preventDefault();
      }
    };

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.tagName === "IMG") {
            if (node.getAttribute("draggable") !== "false") {
              node.setAttribute("draggable", "false");
            }
            const parentAnchor = node.closest("a");
            if (parentAnchor && parentAnchor.getAttribute("draggable") !== "false") {
              parentAnchor.setAttribute("draggable", "false");
            }
          } else {
            disableElementDragging(node);
          }
        });
      }
    });

    document.addEventListener("dragstart", handleDragStart, { capture: true });
    document.addEventListener("contextmenu", handleContextMenu, { capture: true });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener("dragstart", handleDragStart, { capture: true });
      document.removeEventListener("contextmenu", handleContextMenu, { capture: true });
      observer.disconnect();
    };
  }, []);

  return null;
}
