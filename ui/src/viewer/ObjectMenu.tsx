import type { ReactElement, RefObject } from "react";

interface Props {
  ref: RefObject<HTMLDivElement | null>;
  onDelete: () => void;
}

/** What you can do with the selected objects. The browser closes it on Escape or a click outside. */
export function ObjectMenu({ ref, onDelete }: Props): ReactElement {
  return (
    <div ref={ref} popover="auto" className="menu">
      <button type="button" disabled>
        Move
      </button>
      <button type="button" disabled>
        Change
      </button>
      <button type="button" disabled>
        Style
      </button>
      <button type="button" onClick={onDelete}>
        Delete
      </button>
    </div>
  );
}

/** Opens the menu at a point in the window, moved inward if it would cross the edge. */
export function openMenuAt(menu: HTMLElement, x: number, y: number): void {
  // It has no size until it is shown.
  menu.showPopover();
  menu.style.left = `${Math.min(x, window.innerWidth - menu.offsetWidth)}px`;
  menu.style.top = `${Math.min(y, window.innerHeight - menu.offsetHeight)}px`;
}
