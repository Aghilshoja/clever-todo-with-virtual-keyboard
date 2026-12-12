import { LOCAL_STORAGE_KEYS } from "../constants/keyboard-constants.js";
import { elements } from "../todos-controller/todos-controller.js";

const RESIZE_HANDLE_SELECTOR = "[data-keyboard-resize]";

const MIN_WIDTH = 320;
const MIN_HEIGHT = 180;

const resizeState = {
  activePointerId: null,
  direction: null,
  startX: 0,
  startY: 0,
  startLeft: 0,
  startTop: 0,
  startWidth: 0,
  startHeight: 0,
  startRight: 0,
  startBottom: 0,
};

const RESIZE_DIRECTIONS = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

const createResizeHandles = () => {
  if (elements.keyboardSection.querySelector(RESIZE_HANDLE_SELECTOR)) {
    return;
  }

  RESIZE_DIRECTIONS.forEach((direction) => {
    const handle = document.createElement("button");

    handle.type = "button";
    handle.className = `keyboard-resize-handle keyboard-resize-handle--${direction}`;

    handle.dataset.keyboardResize = direction;

    handle.setAttribute("aria-label", `Resize keyboard ${direction}`);

    elements.keyboardSection.append(handle);
  });
};

const saveKeyboardGeometry = () => {
  try {
    const { style } = elements.keyboardSection;

    const position = {
      left: parseFloat(style.left),
      top: parseFloat(style.top),
    };

    const size = {
      width: parseFloat(style.width),
      height: parseFloat(style.height),
    };

    localStorage.setItem(
      LOCAL_STORAGE_KEYS.KEYBOARD_POSITION,
      JSON.stringify(position),
    );

    localStorage.setItem(
      LOCAL_STORAGE_KEYS.KEYBOARD_SIZE,
      JSON.stringify(size),
    );
  } catch (error) {
    console.error("Unable to save keyboard geometry:", error);
  }
};

const handleKeyboardResizeStart = (e) => {
  if (e.button !== 0) return;

  const resizeHandle = e.target.closest(RESIZE_HANDLE_SELECTOR);

  if (!resizeHandle || !elements.keyboardSection.contains(resizeHandle)) {
    return;
  }

  e.preventDefault();
  e.stopPropagation();

  if (resizeState.activePointerId !== null) return;

  const direction = resizeHandle.dataset.keyboardResize;

  const keyboardRect = elements.keyboardSection.getBoundingClientRect();

  resizeState.activePointerId = e.pointerId;
  resizeState.direction = direction;

  resizeState.startX = e.clientX;
  resizeState.startY = e.clientY;

  resizeState.startLeft = keyboardRect.left;
  resizeState.startTop = keyboardRect.top;

  // offsetWidth/Height avoid using the scaled dimensions
  // returned by getBoundingClientRect().
  resizeState.startWidth = elements.keyboardSection.offsetWidth;
  resizeState.startHeight = elements.keyboardSection.offsetHeight;

  resizeState.startRight = resizeState.startLeft + resizeState.startWidth;

  resizeState.startBottom = resizeState.startTop + resizeState.startHeight;

  try {
    resizeHandle.setPointerCapture(e.pointerId);
  } catch {
    resizeState.activePointerId = null;
    resizeState.direction = null;
  }
};

const handleKeyboardResizeMove = (e) => {
  if (e.pointerId !== resizeState.activePointerId) return;

  e.preventDefault();

  const {
    direction,
    startX,
    startY,
    startLeft,
    startTop,
    startRight,
    startBottom,
  } = resizeState;

  const deltaX = e.clientX - startX;
  const deltaY = e.clientY - startY;

  const minWidth = Math.min(MIN_WIDTH, window.innerWidth);
  const minHeight = Math.min(MIN_HEIGHT, window.innerHeight);

  let left = startLeft;
  let right = startRight;

  let top = startTop;
  let bottom = startBottom;

  // Horizontal resizing

  if (direction.includes("w")) {
    left = Math.min(Math.max(startLeft + deltaX, 0), startRight - minWidth);
  }

  if (direction.includes("e")) {
    right = Math.max(
      Math.min(startRight + deltaX, window.innerWidth),
      startLeft + minWidth,
    );
  }

  // Vertical resizing

  if (direction.includes("n")) {
    top = Math.min(Math.max(startTop + deltaY, 0), startBottom - minHeight);
  }

  if (direction.includes("s")) {
    bottom = Math.max(
      Math.min(startBottom + deltaY, window.innerHeight),
      startTop + minHeight,
    );
  }

  const width = right - left;
  const height = bottom - top;

  // Apply the new geometry.

  elements.keyboardSection.style.left = `${left}px`;
  elements.keyboardSection.style.top = `${top}px`;

  elements.keyboardSection.style.right = "auto";

  elements.keyboardSection.style.width = `${width}px`;
  elements.keyboardSection.style.height = `${height}px`;
};

const handleKeyboardResizeEnd = (e) => {
  if (e.pointerId !== resizeState.activePointerId) return;

  saveKeyboardGeometry();

  resizeState.activePointerId = null;
  resizeState.direction = null;
};

const loadKeyboardSize = () => {
  let savedSize;

  try {
    const storedSize = localStorage.getItem(LOCAL_STORAGE_KEYS.KEYBOARD_SIZE);
    if (!storedSize) throw new Error("no value stored");
    savedSize = JSON.parse(storedSize);
  } catch {
    elements.keyboardSection.style.height = "300px";
    return;
  }

  if (
    !savedSize ||
    !Number.isFinite(savedSize.width) ||
    !Number.isFinite(savedSize.height)
  ) {
    return;
  }

  const width = Math.min(
    Math.max(savedSize.width, Math.min(MIN_WIDTH, window.innerWidth)),
    window.innerWidth,
  );

  const height = Math.min(
    Math.max(savedSize.height, Math.min(MIN_HEIGHT, window.innerHeight)),
    window.innerHeight,
  );

  elements.keyboardSection.style.width = `${width}px`;
  elements.keyboardSection.style.height = `${height}px`;
};

export {
  handleKeyboardResizeEnd,
  loadKeyboardSize,
  handleKeyboardResizeMove,
  handleKeyboardResizeStart,
  createResizeHandles,
};
