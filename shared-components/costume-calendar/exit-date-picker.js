import {
  KEYBOARD_STATES,
  LOCAL_STORAGE_KEYS,
  PLACEHOLDERS,
} from "../../constants/keyboard-constants.js";
import {
  ATTR_STATES,
  EDIT_MODES,
  INACTIVE,
  HIDDEN,
  VISIBLE,
  SEARCH_MODE,
} from "../../constants/todo-constants.js";
import { virtualKeyboard } from "../../keyboard-controler/keyboard-controler.js";
import { updateTextEditor } from "../../keyboard-view/keyboard-caret-positioning.js";
import {
  disableSubmitIfInputEmpty,
  ensurePlaceholder,
} from "../../keyboard-view/keyboard-input-behavior.js";
import { ensureCaret } from "../../keyboard-view/keyboard-input-caret.js";
import { elements } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";
import { keyboardUiState } from "../../keyboard-view/keyboard-states/states.js";
import { disableSaveDateBtn } from "./show-date-suggestion.js";
import { loadKeyBoardPosition } from "../../keyboard-view/reposition-keyboard.js";
import { closeKeyboard } from "../../keyboard-view/closeKeyboardOnBodyClick.js";

const resetModesAndEnsurePlaceholder = () => {
  appStateUi.activeMode = EDIT_MODES.NO_MODES;
  keyboardUiState.activePlaceholder = PLACEHOLDERS.ENTER_TASK;

  if (appStateUi.searchMode === SEARCH_MODE) {
    elements.exitSearchModebtn.after(elements.inputElement);
    keyboardUiState.activePlaceholder = SEARCH_MODE;
    elements.inputElement.textContent = "";
    elements.inputElement.dataset[KEYBOARD_STATES.INPUT_IN_SEARCH_MODE] = "";
    ensurePlaceholder(elements.inputElement);
  } else elements.circleEl.after(elements.inputElement);

  // In search mode the input is the search field, so it must stay blank.
  // Skip restoring the saved task draft (TEXT_EDITOR) into it
  if (appStateUi.searchMode === SEARCH_MODE) return;

  const savedData = JSON.parse(
    localStorage.getItem(LOCAL_STORAGE_KEYS.TEXT_EDITOR),
  );

  if ((savedData.draftedNewTask ?? "").length > 0) {
    virtualKeyboard.caretManeger.text = savedData.draftedNewTask;
    virtualKeyboard.caretManeger.caretPosition = savedData.caretPosition;
    const caret = ensureCaret(elements.inputElement);
    updateTextEditor(elements.inputElement, caret);
    delete elements.inputElement.dataset[KEYBOARD_STATES.INPUT_CARET];
  } else {
    virtualKeyboard.resetCaretState();
    elements.inputElement.textContent = "";
    ensurePlaceholder(elements.inputElement);
    disableSubmitIfInputEmpty();
  }
};

const hideDateMode = () => {
  elements.dateContainer.dataset[ATTR_STATES.DATE_CONTAINER] =
    INACTIVE.DATE_CONTAINER;

  resetModesAndEnsurePlaceholder();
  disableSaveDateBtn();
  hideEditTaskDateUI();
  loadKeyBoardPosition();
};

const hideEditTaskDateUI = () => {
  elements.quickOptionsContainer.dataset[ATTR_STATES.QUICK_OPTIONS_CONTAINER] =
    VISIBLE.QUICK_OPTIONS_CONTAINER;

  elements.taskDateSuggestion.dataset[ATTR_STATES.DATA_SUGGESTION] =
    HIDDEN.DATA_SUGGESTION;

  appStateUi.activeMode = EDIT_MODES.DATE_MODE;

  closeKeyboard();
};

const exitDateMode = () => {
  hideDateMode();
  appStateUi.draftedDate = null;
};

const exitEditingDate = () => {
  hideEditTaskDateUI();
};

export { exitDateMode, exitEditingDate, resetModesAndEnsurePlaceholder };
