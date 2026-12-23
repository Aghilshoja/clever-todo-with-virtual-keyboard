import { ensureCaret, deleteCharBeforeCaret } from "./keyboard-input-caret.js";
import { elements } from "../todos-controller/todos-controller.js";
import { handleTaskCharacterLimit } from "../shared-components/handle-task-character-limit.js";
import { disableOrEnableSaveBtn } from "../shared-components/handle-disabling-or-enabling-saving-task-edits.js";
import { saveInputText } from "../shared-components/save-drafted-text-input-to-local-storage.js";
import { virtualKeyboard } from "../keyboard-controler/keyboard-controler.js";
import {
  PLACEHOLDERS,
  KEYBOARD_ACTIONS,
  KEYBOARD_STATES,
  TERMINAL,
} from "../constants/keyboard-constants.js";
import { showDateSuggestion } from "../shared-components/costume-calendar/show-date-suggestion.js";
import { updateTextEditor } from "./keyboard-caret-positioning.js";
import { limitTimeInput } from "../shared-components/costume-clock/validate-time-input.js";
import { appStateUi } from "../shared-components/todo-states/states.js";
import { keyboardUiState } from "./keyboard-states/states.js";
import { MICROPHONE_MODE, SEARCH_MODE } from "../constants/todo-constants.js";
import { disableOrEnableSectionSaveBtn } from "../shared-components/sections/section-helpers.js";
import { searchTasks } from "../shared-components/search-tasks.js";

export const pressBackspace = (e) => {
  if (e.target.closest(`[${KEYBOARD_ACTIONS.BACKSPACE}]`)) {
    keyboardUiState.pressStartTime = Date.now();
    keyboardUiState.backspaceClient.clientX = e.clientX;
    keyboardUiState.backspaceClient.clientY = e.clientY;
    keyboardUiState.isBackspacePressed = true;
    keyboardUiState.backSpaceTimer = setTimeout(() => {
      if (keyboardUiState.isBackspacePressed) startContinuousDelete();
    }, keyboardUiState.holdThreshold);
  }
};

export const releaseBackspace = () => {
  clearInterval(keyboardUiState.deleteTimer);
  clearTimeout(keyboardUiState.backSpaceTimer);

  /* Exit early if pointer moved away: 
   isBackspacePressed is false when pointermove > 10px, so single deletion is skipped. 
   If still true, the finger hasn't moved, and single deletion can happen. */
  if (!keyboardUiState.isBackspacePressed) return;

  const pressDuration = Date.now() - keyboardUiState.pressStartTime;

  if (pressDuration < keyboardUiState.holdThreshold)
    deleteLastCharacterOfInput();
  keyboardUiState.isBackspacePressed = false;
};

export const cancelPointer = () => {
  if (!keyboardUiState.isBackspacePressed) return;
  clearInterval(keyboardUiState.deleteTimer);
  clearTimeout(keyboardUiState.backSpaceTimer);
  keyboardUiState.isBackspacePressed = false;
};

export const moveBackspacePointer = (e) => {
  if (!keyboardUiState.isBackspacePressed) return;
  const clientX = e.clientX - keyboardUiState.backspaceClient.clientX;
  const clientY = e.clientY - keyboardUiState.backspaceClient.clientY;

  if (Math.hypot(clientX, clientY) > 10) {
    clearTimeout(keyboardUiState.backSpaceTimer);
    clearInterval(keyboardUiState.deleteTimer);
    keyboardUiState.isBackspacePressed = false;
  }
};
const startContinuousDelete = () => {
  const interval = 50;

  keyboardUiState.deleteTimer = setInterval(() => {
    if (!keyboardUiState.isBackspacePressed) {
      clearInterval(keyboardUiState.deleteTimer);
      return;
    }

    // Delete in chunks for faster deletion
    for (let i = 0; i < 1; i++) {
      if (elements.inputElement.textContent.length > 0) {
        deleteLastCharacterOfInput();
      }
    }
  }, interval);
};

const addCaretToInput = (input) => {
  input.dataset[KEYBOARD_STATES.INPUT_CARET] = "";
};

export const ensurePlaceholder = (input) => {
  const isInputEmpty = input.textContent === "";

  if (keyboardUiState.activePlaceholder === SEARCH_MODE && isInputEmpty) {
    addCaretToInput(input);
    input.textContent = input.dataset.searchModePlaceholder;
  }

  if (
    keyboardUiState.activePlaceholder === TERMINAL.TERMINAL_MODE &&
    isInputEmpty
  ) {
    addCaretToInput(input);
    input.dataset[KEYBOARD_STATES.TERMINAL_CURSOR] = "";
    input.textContent = "";
  }

  if (
    keyboardUiState.activePlaceholder === PLACEHOLDERS.SECTION_DESCRIPTION &&
    isInputEmpty
  ) {
    addCaretToInput(input);
    input.textContent = input.dataset.sectionDescription;
  }
  if (
    keyboardUiState.activePlaceholder === PLACEHOLDERS.SECTION_NAME &&
    isInputEmpty
  ) {
    addCaretToInput(input);
    input.textContent = input.dataset.sectionName;
  }

  if (
    keyboardUiState.activePlaceholder === PLACEHOLDERS.EDIT_TIME &&
    isInputEmpty
  ) {
    virtualKeyboard.caretManeger.text = "";
    virtualKeyboard.caretManeger.caretPosition = "".length;
    const caret = ensureCaret(input);
    updateTextEditor(input, caret);
  }

  if (
    keyboardUiState.activePlaceholder === PLACEHOLDERS.EDIT_TASK_DATE &&
    isInputEmpty
  ) {
    addCaretToInput(input);
    input.textContent = input.dataset.editTaskDate;
  }

  if (
    keyboardUiState.activePlaceholder === PLACEHOLDERS.DESCRIPTION &&
    isInputEmpty
  ) {
    addCaretToInput(input);
    input.textContent = input.dataset.description;
  }

  if (
    keyboardUiState.activePlaceholder === PLACEHOLDERS.EDIT_TASK &&
    isInputEmpty
  ) {
    addCaretToInput(input);
    input.textContent = input.dataset.editPlaceholder;
  }

  if (
    keyboardUiState.activePlaceholder === PLACEHOLDERS.ENTER_TASK &&
    isInputEmpty
  ) {
    addCaretToInput(input);
    input.textContent = input.dataset.placeholder;
  }
};

export const clearPlaceholder = (input) => {
  const isTherePlaceholder =
    input.textContent === PLACEHOLDERS.DESCRIPTION ||
    input.textContent === PLACEHOLDERS.EDIT_TASK ||
    input.textContent === PLACEHOLDERS.ENTER_TASK;

  if (isTherePlaceholder) input.textContent = "";
};

export const disableSubmitIfInputEmpty = () => {
  elements.submitTask.disabled =
    elements.inputElement.textContent.trim() === PLACEHOLDERS.ENTER_TASK;
};

const deleteLastCharacterOfInput = () => {
  if (appStateUi.microphoneMode === MICROPHONE_MODE.MIC_PROMPT) return;
  const input = elements.inputElement;
  deleteCharBeforeCaret(input);
  ensurePlaceholder(input);
  disableOrEnableSaveBtn();
  saveInputText();
  disableSubmitIfInputEmpty();
  handleTaskCharacterLimit();
  virtualKeyboard.updateAutoCaps();
  showDateSuggestion();
  disableOrEnableSectionSaveBtn();
  searchTasks();
};

export const scrollInputToBottom = () => {
  const input = elements.inputElement;
  input.scrollTop = input.scrollHeight;
};

export const insertText = (input, char, caret) => {
  const caretState = virtualKeyboard.caretManeger;
  const textBeforeCaret = caretState.text.slice(0, caretState.caretPosition);
  const textAfterCaret = caretState.text.slice(caretState.caretPosition);

  caretState.text = textBeforeCaret + char + textAfterCaret;

  caretState.caretPosition += char.length;

  const before = document.createTextNode(
    caretState.text.slice(0, caretState.caretPosition),
  );

  const after = document.createTextNode(
    caretState.text.slice(caretState.caretPosition),
  );

  input.replaceChildren(before, caret, after);
};

export const typeIntoInput = (char) => {
  if (appStateUi.microphoneMode === MICROPHONE_MODE.MIC_PROMPT) return;
  const input = elements.inputElement;

  delete input.dataset[KEYBOARD_STATES.INPUT_CARET];
  delete input.dataset[KEYBOARD_STATES.TERMINAL_CURSOR];

  clearPlaceholder(input);

  const caret = ensureCaret(input);

  insertText(input, char, caret);

  if (keyboardUiState.activePlaceholder === PLACEHOLDERS.EDIT_TIME) {
    limitTimeInput();
  }

  scrollInputToBottom();
  showDateSuggestion();
  disableSubmitIfInputEmpty();
  disableOrEnableSaveBtn();
  handleTaskCharacterLimit();
  saveInputText();
  virtualKeyboard.updateAutoCaps();
  disableOrEnableSectionSaveBtn();
  searchTasks();
};
