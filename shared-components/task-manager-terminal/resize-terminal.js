import { elements } from "../../todos-controller/todos-controller.js";

const RESIZE_HANDLES = [
  "top",
  "right",
  "bottom",
  "left",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

const MIN_WIDTH = 260;
const MIN_HEIGHT = 180;

const terminalResizeState = {
  activePointerId: null,
  direction: null,
  startX: 0,
  startY: 0,
  startLeft: 0,
  startTop: 0,
  startWidth: 0,
  startHeight: 0,
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const createResizeHandles = () => {
  RESIZE_HANDLES.forEach((direction) => {
    const handle = document.createElement("div");

    handle.className = `terminal__resize-handle terminal__resize-handle--${direction}`;
    handle.dataset.resizeDirection = direction;
    handle.setAttribute("aria-hidden", "true");

    elements.terminalContainer.appendChild(handle);
  });
};

const saveResizedTerminal = (resizeValues) => {
  localStorage.setItem(`resized-terminal`, JSON.stringify(resizeValues));
};

const handleTerminalResizeStart = (e) => {
  const handle = e.target.closest("[data-resize-direction]");

  if (!handle || !elements.terminalContainer.contains(handle)) return;
  if (e.button !== 0 || !e.isPrimary) return;
  if (terminalResizeState.activePointerId !== null) return;

  const rect = elements.terminalContainer.getBoundingClientRect();

  terminalResizeState.activePointerId = e.pointerId;
  terminalResizeState.direction = handle.dataset.resizeDirection;

  terminalResizeState.startX = e.clientX;
  terminalResizeState.startY = e.clientY;

  terminalResizeState.startLeft = rect.left;
  terminalResizeState.startTop = rect.top;
  terminalResizeState.startWidth = rect.width;
  terminalResizeState.startHeight = rect.height;

  elements.terminalContainer.style.left = `${rect.left}px`;
  elements.terminalContainer.style.top = `${rect.top}px`;
  elements.terminalContainer.style.right = "auto";
  elements.terminalContainer.style.bottom = "auto";
  elements.terminalContainer.style.width = `${rect.width}px`;
  elements.terminalContainer.style.height = `${rect.height}px`;

  handle.setPointerCapture(e.pointerId);

  elements.terminalContainer.classList.add("resizing-terminal");

  e.preventDefault();
};

const handleTerminalResizeMove = (e) => {
  if (e.pointerId !== terminalResizeState.activePointerId) return;

  e.preventDefault();

  const {
    direction,
    startX,
    startY,
    startLeft,
    startTop,
    startWidth,
    startHeight,
  } = terminalResizeState;

  const deltaX = e.clientX - startX;
  const deltaY = e.clientY - startY;

  const startRight = startLeft + startWidth;
  const startBottom = startTop + startHeight;

  const minWidth = Math.min(MIN_WIDTH, window.innerWidth);
  const minHeight = Math.min(MIN_HEIGHT, window.innerHeight);

  let left = startLeft;
  let top = startTop;
  let width = startWidth;
  let height = startHeight;

  // Horizontal resizing
  if (direction.includes("right")) {
    width = clamp(startWidth + deltaX, minWidth, window.innerWidth - startLeft);
  }

  if (direction.includes("left")) {
    left = clamp(
      startLeft + deltaX,
      Math.max(0, startRight - window.innerWidth),
      startRight - minWidth,
    );

    width = startRight - left;
  }

  // Vertical resizing
  if (direction.includes("bottom")) {
    height = clamp(
      startHeight + deltaY,
      minHeight,
      window.innerHeight - startTop,
    );
  }

  if (direction.includes("top")) {
    top = clamp(
      startTop + deltaY,
      Math.max(0, startBottom - window.innerHeight),
      startBottom - minHeight,
    );

    height = startBottom - top;
  }

  elements.terminalContainer.style.left = `${left}px`;
  elements.terminalContainer.style.top = `${top}px`;
  elements.terminalContainer.style.width = `${width}px`;
  elements.terminalContainer.style.height = `${height}px`;

  saveResizedTerminal({ left, top, height, width });
};

const handleTerminalResizeEnd = (e) => {
  if (e.pointerId !== terminalResizeState.activePointerId) return;

  terminalResizeState.activePointerId = null;
  terminalResizeState.direction = null;

  elements.terminalContainer.classList.remove("resizing-terminal");
};

const loadResizedTerminal = () => {
  const resizedTerminal = JSON.parse(localStorage.getItem("resized-terminal"));
  if (!resizedTerminal) return;

  const { left, top, width, height } = resizedTerminal;

  elements.terminalContainer.style.left = `${left}px`;
  elements.terminalContainer.style.top = `${top}px`;
  elements.terminalContainer.style.width = `${width}px`;
  elements.terminalContainer.style.height = `${height}px`;
};

export {
  handleTerminalResizeEnd,
  handleTerminalResizeMove,
  handleTerminalResizeStart,
  createResizeHandles,
  loadResizedTerminal,
};
