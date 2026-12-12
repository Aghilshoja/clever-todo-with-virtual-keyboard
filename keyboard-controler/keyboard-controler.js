import { KeyboardApp } from "../keyboard-model/keyboard-model.js";
import {
  createRows,
  createKeys,
  updateKeysText,
} from "../keyboard-view/build-keyboard-ui.js";
import { ensurePlaceholder } from "../keyboard-view/keyboard-input-behavior.js";
import { loadDraftedInputText } from "../shared-components/save-drafted-text-input-to-local-storage.js";
import { elements } from "../todos-controller/todos-controller.js";
import {
  registerDragAndDropListeners,
  registerKeyboardListeners,
  registerKeyboardPointerListeners,
} from "../keyboard-view/keyboard-listeners/keyboard-listeners.js";
import { loadKeyBoardPosition } from "../keyboard-view/reposition-keyboard.js";
import { moveInputElementToTerminalView } from "../shared-components/task-manager-terminal/load-terminal.js";
import { loadKeyboardSize } from "../keyboard-view/resize-keyboard.js";
import { loadTerminalVisibility } from "../shared-components/task-manager-terminal/toggle-terminal-activation.js";

export const virtualKeyboard = new KeyboardApp();

moveInputElementToTerminalView();

virtualKeyboard.subscribe(KeyboardApp.EVENTS.CLEAR_KEYBOARD, () => {
  const keyboard = (elements.keyboardContainer.textContent = "");
  return keyboard;
});
virtualKeyboard.subscribe(KeyboardApp.EVENTS.CREATE_ROWS, createRows);
virtualKeyboard.subscribe(KeyboardApp.EVENTS.CREATE_KEYS, createKeys);
virtualKeyboard.subscribe(KeyboardApp.EVENTS.UPDATE_KEYS, updateKeysText);
virtualKeyboard.loadNewKeyboardlayout();
virtualKeyboard.currentCapsLock();

const initApp = () => {
  ensurePlaceholder(elements.inputElement);

  registerDragAndDropListeners();
  registerKeyboardListeners();
  registerKeyboardPointerListeners();

  document.addEventListener("DOMContentLoaded", () => {
    loadDraftedInputText();
    loadKeyBoardPosition();
  });

  loadKeyboardSize();
  loadTerminalVisibility();
};

initApp();
