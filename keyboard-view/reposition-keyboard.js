import {
  KEYBOARD_ACTIONS,
  LOCAL_STORAGE_KEYS,
} from "../constants/keyboard-constants.js";
import { elements } from "../todos-controller/todos-controller.js";
import { keyboardUiState } from "./keyboard-states/states.js";

const DRAG_HANDLE_SELECTOR = `[${KEYBOARD_ACTIONS.DRAG_KEYBOARD}]`;

const saveKeyboardPosition = (position) => {
  try {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.KEYBOARD_POSITION,
      JSON.stringify(position),
    );
  } catch (error) {
    console.error("Unable to save keyboard position:", error);
  }
};

const getDragHandle = (target) => target?.closest?.(DRAG_HANDLE_SELECTOR);

const getDragHandleGeometry = (keyboardRect, dragHandle) => {
  const dragHandleRect = dragHandle.getBoundingClientRect();

  return {
    offsetX: dragHandleRect.left - keyboardRect.left,
    offsetY: dragHandleRect.top - keyboardRect.top,
    width: dragHandleRect.width,
    height: dragHandleRect.height,
  };
};

const clampKeyboardPosition = (proposedLeft, proposedTop, geometry) => {
  const { minVisible } = keyboardUiState.kbDragState;

  const visibleX = Math.min(minVisible, geometry.width, window.innerWidth / 2);

  const visibleY = Math.min(minVisible, geometry.height, window.innerHeight);

  // Horizontal: keep at least visibleX pixels of the drag handle accessible.
  const minLeft = visibleX - geometry.offsetX - geometry.width;

  const maxLeft = window.innerWidth - visibleX - geometry.offsetX;

  // Vertical: don't allow the top of the drag handle above the viewport.
  // At the bottom, keep at least visibleY pixels accessible.
  const minTop = -geometry.offsetY;

  const maxTop = window.innerHeight - visibleY - geometry.offsetY;

  return {
    left: Math.min(Math.max(proposedLeft, minLeft), maxLeft),
    top: Math.min(Math.max(proposedTop, minTop), maxTop),
  };
};

const handleKeyboardDragStart = (e) => {
  if (e.button !== 0) return;

  const dragState = keyboardUiState.kbDragState;

  if (dragState.activePointerId !== null) return;

  const dragHandle = getDragHandle(e.target);

  if (!dragHandle || !elements.keyboardSection.contains(dragHandle)) {
    return;
  }

  const keyboardRect = elements.keyboardSection.getBoundingClientRect();

  const geometry = getDragHandleGeometry(keyboardRect, dragHandle);

  try {
    dragHandle.setPointerCapture(e.pointerId);
  } catch {
    return;
  }

  dragState.offsetX = e.clientX - keyboardRect.left;
  dragState.offsetY = e.clientY - keyboardRect.top;

  // Preserve the handle's original geometry throughout this drag.
  dragState.handleGeometry = geometry;

  dragState.activePointerId = e.pointerId;

  dragState.pressTimer = setTimeout(() => {
    dragState.isDragging = true;
    elements.keyboardSection.classList.add("dragging-keyboard");
  }, dragState.holdThreshold);
};

const handleKeyboardMove = (e) => {
  const dragState = keyboardUiState.kbDragState;

  if (e.pointerId !== dragState.activePointerId) return;
  if (!dragState.isDragging) return;

  e.preventDefault();

  const proposedLeft = e.clientX - dragState.offsetX;
  const proposedTop = e.clientY - dragState.offsetY;

  const { left, top } = clampKeyboardPosition(
    proposedLeft,
    proposedTop,
    dragState.handleGeometry,
  );

  elements.keyboardSection.style.left = `${left}px`;
  elements.keyboardSection.style.top = `${top}px`;

  saveKeyboardPosition({ left, top });
};

const handleKeyboardDragEnd = (e) => {
  const dragState = keyboardUiState.kbDragState;

  if (e.pointerId !== dragState.activePointerId) return;

  if (dragState.pressTimer !== null) {
    clearTimeout(dragState.pressTimer);
  }

  dragState.pressTimer = null;
  dragState.isDragging = false;
  dragState.activePointerId = null;
  dragState.handleGeometry = null;

  elements.keyboardSection.classList.remove("dragging-keyboard");
};

const loadKeyBoardPosition = () => {
  let savedPosition;

  try {
    const storedPosition = localStorage.getItem(
      LOCAL_STORAGE_KEYS.KEYBOARD_POSITION,
    );

    if (!storedPosition) return;

    savedPosition = JSON.parse(storedPosition);
  } catch {
    return;
  }

  if (
    !savedPosition ||
    !Number.isFinite(savedPosition.left) ||
    !Number.isFinite(savedPosition.top)
  ) {
    return;
  }

  const dragHandle =
    elements.keyboardSection.querySelector(DRAG_HANDLE_SELECTOR);

  // The terminal keyboard must be rendered before restoring its position.
  if (!dragHandle) return;

  const keyboardRect = elements.keyboardSection.getBoundingClientRect();

  const geometry = getDragHandleGeometry(keyboardRect, dragHandle);

  const { left, top } = clampKeyboardPosition(
    savedPosition.left,
    savedPosition.top,
    geometry,
  );

  elements.keyboardSection.style.left = `${left}px`;
  elements.keyboardSection.style.top = `${top}px`;

  saveKeyboardPosition({ left, top });
};

export {
  handleKeyboardDragStart,
  handleKeyboardMove,
  handleKeyboardDragEnd,
  loadKeyBoardPosition,
};
