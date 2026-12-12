import { LOCAL_STORAGE_KEYS } from "../../constants/keyboard-constants.js";
import { TODO_LOCAL_STORAGE_KEYS } from "../../constants/todo-constants.js";
import { elements } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";

const MIN_VISIBLE = 40;
const DRAG_HANDLE_SELECTOR = ".terminal__bar";

const terminalDragState = appStateUi.terminalDragState;

const saveTerminalPosition = (terminalPosition) => {
  localStorage.setItem("terminal-position", JSON.stringify(terminalPosition));
};

const handleTerminalDragStart = (e) => {
  if (e.button !== 0 || !e.isPrimary) return;

  // Don't drag the terminal when clicking its window controls.
  if (e.target.closest("button")) return;

  const dragBar = e.target.closest(DRAG_HANDLE_SELECTOR);

  if (!dragBar || !elements.terminalBar.contains(dragBar)) return;

  if (terminalDragState.activePointerId !== null) return;

  const terminalRect = elements.terminalContainer.getBoundingClientRect();
  const barRect = elements.terminalBar.getBoundingClientRect();

  try {
    elements.terminalBar.setPointerCapture(e.pointerId);
  } catch {
    return;
  }

  terminalDragState.activePointerId = e.pointerId;

  // Record where the user grabbed the terminal.
  terminalDragState.offsetX = e.clientX - terminalRect.left;
  terminalDragState.offsetY = e.clientY - terminalRect.top;

  // Record the title bar's geometry relative to the terminal.
  terminalDragState.barOffsetX = barRect.left - terminalRect.left;
  terminalDragState.barOffsetY = barRect.top - terminalRect.top;
  terminalDragState.barWidth = barRect.width;
  terminalDragState.barHeight = barRect.height;

  // Convert the initially centered terminal into explicit coordinates.
  elements.terminalContainer.style.left = `${terminalRect.left}px`;
  elements.terminalContainer.style.top = `${terminalRect.top}px`;
  elements.terminalContainer.style.right = "auto";

  elements.terminalContainer.classList.add("dragging-terminal");

  e.preventDefault();
};

const handleTerminalMove = (e) => {
  if (e.pointerId !== terminalDragState.activePointerId) return;

  e.preventDefault();

  const { offsetX, offsetY, barOffsetX, barOffsetY, barWidth, barHeight } =
    terminalDragState;

  const proposedLeft = e.clientX - offsetX;
  const proposedTop = e.clientY - offsetY;

  // Horizontal: keep at least MIN_VISIBLE pixels of the title bar visible.
  const minLeft = MIN_VISIBLE - barOffsetX - barWidth;

  const maxLeft = window.innerWidth - MIN_VISIBLE - barOffsetX;

  // Vertical: keep the entire title bar inside the viewport.
  const minTop = -barOffsetY;

  const maxTop = window.innerHeight - barOffsetY - barHeight;

  const left = Math.min(Math.max(proposedLeft, minLeft), maxLeft);
  const top = Math.min(Math.max(proposedTop, minTop), maxTop);

  elements.terminalContainer.style.left = `${left}px`;
  elements.terminalContainer.style.top = `${top}px`;

  saveTerminalPosition({ left, top });
};

const handleTerminalDragEnd = (e) => {
  if (e.pointerId !== terminalDragState.activePointerId) return;

  terminalDragState.activePointerId = null;

  elements.terminalContainer.classList.remove("dragging-terminal");
};

const loadTerminalPosition = () => {
  const currentTerminalPosition = JSON.parse(
    localStorage.getItem(TODO_LOCAL_STORAGE_KEYS.TERMINAL_POSITION),
  );

  if (!currentTerminalPosition) return;

  const { left, top } = currentTerminalPosition;

  if (!Number.isFinite(top) || !Number.isFinite(left)) {
    return;
  }

  elements.terminalContainer.style.left = `${left}px`;
  elements.terminalContainer.style.top = `${top}px`;
};

export {
  loadTerminalPosition,
  handleTerminalDragEnd,
  handleTerminalMove,
  handleTerminalDragStart,
};
