import {
  KEYBOARD_CLOSED,
  KEYBOARD_OPEN,
  KEYBOARD_STATES,
  PLACEHOLDERS,
  TERMINAL,
} from "../constants/keyboard-constants.js";
import { ADD_SECTION, EDIT_MODES } from "../constants/todo-constants.js";
import { virtualKeyboard } from "../keyboard-controler/keyboard-controler.js";
import { disableOrEnableSaveBtn } from "../shared-components/handle-disabling-or-enabling-saving-task-edits.js";
import { handleTaskCharacterLimit } from "../shared-components/handle-task-character-limit.js";
import { saveInputText } from "../shared-components/save-drafted-text-input-to-local-storage.js";
import { disableOrEnableSectionSaveBtn } from "../shared-components/sections/section-helpers.js";
import { appStateUi } from "../shared-components/todo-states/states.js";
import { elements } from "../todos-controller/todos-controller.js";
import { updateTextEditor } from "./keyboard-caret-positioning.js";
import {
  disableSubmitIfInputEmpty,
  scrollInputToBottom,
} from "./keyboard-input-behavior.js";
import { ensureCaret } from "./keyboard-input-caret.js";
import { keyboardUiState } from "./keyboard-states/states.js";

const LONG_PRESS_DURATION_MS = 2000;

let longPressTimerId = null;
let hasLongPressElapsed = false; // was: isPressedMoreThan2

const startLongPressToRevealPaste = () => {
  longPressTimerId = setTimeout(() => {
    elements.contextMenu.dataset[KEYBOARD_STATES.CONTEXT_MENU] =
      KEYBOARD_OPEN.CONTEXT_MENU;

    const isTerminalActive =
      keyboardUiState.activePlaceholder === TERMINAL.TERMINAL_MODE;

    if (isTerminalActive) {
      elements.contextMenu.dataset[KEYBOARD_STATES.CONTEXT_MENU_IN_TERMINAL] =
        "";
    } else {
      elements.contextMenu.dataset[KEYBOARD_STATES.CONTEXT_MENU_NON_TERMINAL] =
        "";
    }
    hasLongPressElapsed = true;
  }, LONG_PRESS_DURATION_MS);
};

const cancelPendingLongPress = () => {
  clearTimeout(longPressTimerId);
  longPressTimerId = null;
  hasLongPressElapsed = false;
};

const enableOrDisableSaveButtonsAfterPaste = (
  isAddSectionMode,
  isEditSectionMode,
) => {
  const isEditMode = appStateUi.activeMode === EDIT_MODES.EDIT_TASK;
  const isDescriptionMode = appStateUi.activeMode === EDIT_MODES.DESCRIPTION;

  if (isDescriptionMode || isEditMode) {
    disableOrEnableSaveBtn();
  } else if (isAddSectionMode || isEditSectionMode) {
    disableOrEnableSectionSaveBtn();
  }
};

const insertClipboardTextAtCaret = async () => {
  elements.contextMenu.dataset[KEYBOARD_STATES.CONTEXT_MENU] =
    KEYBOARD_CLOSED.CONTEXT_MENU;

  let clipboardText;
  try {
    clipboardText = await navigator.clipboard.readText();
  } catch (err) {
    console.error("Unable to read clipboard:", err);
    return;
  }

  if (!clipboardText) return;

  const isEnterTaskMode =
    keyboardUiState.activePlaceholder === PLACEHOLDERS.ENTER_TASK;

  const isEditSectionMode = appStateUi.activeMode === EDIT_MODES.EDIT_SECTION;
  const isAddSectionMode = appStateUi.addSectionMode === ADD_SECTION.SECTION;

  if (isEnterTaskMode || isEditSectionMode || isAddSectionMode) {
    delete elements.inputElement.dataset[KEYBOARD_STATES.INPUT_CARET];
  }

  const { caretManeger } = virtualKeyboard;
  const caretPosition = caretManeger.caretPosition;
  const newCaretPosition = caretPosition + clipboardText.length;

  const textBeforeCaret = caretManeger.text.slice(0, caretPosition);
  const textAfterCaret = caretManeger.text.slice(caretPosition);

  caretManeger.text = textBeforeCaret + clipboardText + textAfterCaret;
  caretManeger.caretPosition = newCaretPosition;

  const caret = ensureCaret(elements.inputElement);
  updateTextEditor(elements.inputElement, caret);

  enableOrDisableSaveButtonsAfterPaste(isAddSectionMode, isEditSectionMode);

  saveInputText();
  handleTaskCharacterLimit();
  scrollInputToBottom();
  disableSubmitIfInputEmpty();
};

const dismissContextMenuOnOutsideClick = () => {
  elements.contextMenu.dataset[KEYBOARD_STATES.CONTEXT_MENU] =
    KEYBOARD_CLOSED.CONTEXT_MENU;
};

export {
  startLongPressToRevealPaste,
  cancelPendingLongPress,
  insertClipboardTextAtCaret,
  dismissContextMenuOnOutsideClick,
};
