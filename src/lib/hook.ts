import { useState, useEffect } from "react";

/**
 * Gets bounding boxes for an element. This is implemented for you
 */
export function getElementBounds(elem: HTMLElement) {
  const bounds = elem.getBoundingClientRect();
  const top = bounds.top + window.scrollY;
  const left = bounds.left + window.scrollX;

  return {
    x: left,
    y: top,
    top,
    left,
    width: bounds.width,
    height: bounds.height,
  };
}

/**
 * **TBD:** Implement a function that checks if a point is inside an element
 */
export function isPointInsideElement(
  coordinate: { x: number; y: number },
  element: HTMLElement
): boolean {
  const bound = getElementBounds(element);
  console.log("isPointInsideElement:", coordinate, element, bound);
  return (coordinate.x > bound.x && coordinate.x < (bound.x + bound.width) &&
      coordinate.y > bound.y && coordinate.y < (bound.y + bound.height));
}

/**
 * **TBD:** Implement a function that returns the height of the first line of text in an element
 * We will later use this to size the HTML element that contains the hover player
 */
export function getLineHeightOfFirstLine(element: HTMLElement): number {
  if (element.childNodes.length == 1 && element.childNodes[0].nodeType !== Node.TEXT_NODE) {
    return getLineHeightOfFirstLine(element.children[0] as HTMLElement);
  }

  // Get the computed style of the element
  const style = window.getComputedStyle(element);

  // Get text content
  const text = element.textContent?.trim();
  if (!text) return 0;

  // Create a temporary measuring element
  const temp = document.createElement("span");
  temp.textContent = text.split(/\s+/)[0] || "."; // one word is enough
  temp.style.whiteSpace = "nowrap";

  // Apply font-related styles from original element
  const props = [
    "fontFamily",
    "fontSize",
    "fontWeight",
    "fontStyle",
    "letterSpacing",
    "lineHeight",
    "textTransform"
  ];
  for (const prop of props) {
    temp.style[prop as any] = style[prop as any];
  }

  // Hide visually but keep measurable
  temp.style.visibility = "hidden";
  temp.style.position = "absolute";

  document.body.appendChild(temp);

  // Measure
  const height = temp.getBoundingClientRect().height;

  // Clean up
  document.body.removeChild(temp);

  return height;
}

export type HoveredElementInfo = {
  element: HTMLElement;
  top: number;
  left: number;
  heightOfFirstLine: number;
};

/**
 * **TBD:** Implement a React hook to be used to help to render hover player
 * Return the absolute coordinates on where to render the hover player
 * Returns null when there is no active hovered paragraph
 * Note: If using global event listeners, attach them window instead of document to ensure tests pass
 */
export function useHoveredParagraphCoordinate(
  parsedElements: HTMLElement[]
): HoveredElementInfo | null {
  if (parsedElements.length <= 0) {
    return null;
  }

  const [hei, setHei] = useState<HoveredElementInfo | null>(null);

  useEffect(() => {
    const updateMousePosition = (event: MouseEvent) => {
      console.log("will update:", event.clientX, event.clientY);

      const hoveredEl = parsedElements.find((el) => {
        console.log("try:", el);
        return isPointInsideElement({x: event.clientX, y: event.clientY}, el);
      });
      if (!hoveredEl) {
        setHei(null);
      } else {
        const hoveredElBound = getElementBounds(hoveredEl);
        setHei({
          element: hoveredEl,
          top: hoveredElBound.top,
          left: hoveredElBound.left,
          heightOfFirstLine: getLineHeightOfFirstLine(hoveredEl),
        });
      }
    };

    window.addEventListener('mousemove', updateMousePosition);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
    };
  }, []);

  return hei;
}
