import { LOCAL_STORAGE_KEYS } from "../constants/keyboard-constants.js";
import { TODO_LOCAL_STORAGE_KEYS } from "../constants/todo-constants.js";
import { elements } from "../todos-controller/todos-controller.js";

const resetTerminalPosition = () => {
  localStorage.removeItem(TODO_LOCAL_STORAGE_KEYS.TERMINAL_POSITION);

  elements.terminalContainer.style.top = "";
  elements.terminalContainer.style.left = "";
};

const resetTerminalSize = () => {
  localStorage.removeItem(TODO_LOCAL_STORAGE_KEYS.TERMINAL_SIZE);

  elements.terminalContainer.style.height = "";
  elements.terminalContainer.style.width = "";
};

const resetKeyboardPosition = () => {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.KEYBOARD_POSITION);

  elements.keyboardSection.style.top = "";
  elements.keyboardSection.style.left = "";
};

const resetKeyboardSize = () => {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.KEYBOARD_SIZE);

  elements.keyboardSection.style.width = "";
  // default height of the keyboard is 300px
  elements.keyboardSection.style.height = "300px";
};

export {
  resetTerminalPosition,
  resetKeyboardPosition,
  resetKeyboardSize,
  resetTerminalSize,
};
