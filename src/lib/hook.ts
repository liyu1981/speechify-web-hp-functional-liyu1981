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
  return (coordinate.x > bound.x && coordinate.x < (bound.x + bound.width) &&
      coordinate.y > bound.y && coordinate.y < (bound.y + bound.height));
}

/**
 * **TBD:** Implement a function that returns the height of the first line of text in an element
 * We will later use this to size the HTML element that contains the hover player
 */
export function getLineHeightOfFirstLine(element: HTMLElement): number {
  const style = window.getComputedStyle(element);
  const firstLineStyle = window.getComputedStyle(element, '::first-line');
  // console.log("getLineHeightOfFirstLine:", firstLineStyle.getPropertyValue('line-height'), style.getPropertyValue('line-height'));
  return parseInt(firstLineStyle.getPropertyValue('line-height')) || parseInt(style.getPropertyValue('line-height'));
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

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateMousePosition = (event: any) => {
      setMousePosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', updateMousePosition);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
    };
  }, []);

  const hoveredEl = parsedElements.find((el) => {
    return isPointInsideElement(mousePosition, el);
  });
  if (!hoveredEl) {
    return null;
  }

  const hoveredElBound = getElementBounds(hoveredEl);

  return {
    element: hoveredEl,
    top: hoveredElBound.top,
    left: hoveredElBound.left,
    heightOfFirstLine: getLineHeightOfFirstLine(hoveredEl),
  };
}
