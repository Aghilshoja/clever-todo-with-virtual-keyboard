import {
  KEYBOARD_ACTIVE,
  KEYBOARD_INACTIVE,
  KEYBOARD_STATES,
  TERMINAL,
} from "../constants/keyboard-constants.js";
import { virtualKeyboard } from "../keyboard-controler/keyboard-controler.js";
import { elements } from "../todos-controller/todos-controller.js";
import { getRequiredDom } from "./handle-disabling-or-enabling-saving-task-edits.js";
import { keyboardUiState } from "../keyboard-view/keyboard-states/states.js";

const resetCharacterLimit = (saveBtn) => {
  elements.submitTask.disabled = false;
  if (saveBtn.saveButton) saveBtn.saveButton.disabled = false;
  elements.inputCharacterLimit.dataset[
    KEYBOARD_STATES.CHARACTER_LIMIT_COUNTER
  ] = KEYBOARD_INACTIVE.CHARACTER_LIMIT;
  elements.inputCharacterLimit.textContent = "";
};

export const handleTaskCharacterLimit = () => {
  const saveBtn = getRequiredDom();

  const MAX_LIMIT = 500;
  const currentTextLength = virtualKeyboard.caretManeger.text.length;

  const isTerminalActive =
    keyboardUiState.activePlaceholder === TERMINAL.TERMINAL_MODE;

  if (isTerminalActive) resetCharacterLimit(saveBtn);
  // Prevent unnecessary UI updates if the character count is not exceeding the limit.
  if (currentTextLength < MAX_LIMIT) return;

  if (currentTextLength > MAX_LIMIT) {
    elements.submitTask.disabled = true;
    if (saveBtn.saveButton) saveBtn.saveButton.disabled = true;

    elements.inputCharacterLimit.dataset[
      KEYBOARD_STATES.CHARACTER_LIMIT_COUNTER
    ] = KEYBOARD_ACTIVE.CHARACTER_LIMIT;

    elements.inputCharacterLimit.textContent = `Task name character limit: ${currentTextLength} / ${MAX_LIMIT}`;
  } else resetCharacterLimit(saveBtn);
};
