import { elements } from "../../todos-controller/todos-controller.js";
import { ensurePlaceholder } from "../../keyboard-view/keyboard-input-behavior.js";
import { disableSubmitIfInputEmpty } from "../../keyboard-view/keyboard-input-behavior.js";
import { ensureCaret } from "../../keyboard-view/keyboard-input-caret.js";
import {
  saveInputText,
  updateEditorState,
} from "../save-drafted-text-input-to-local-storage.js";
import {
  KEYBOARD_STATES,
  LOCAL_STORAGE_KEYS,
  PLACEHOLDERS,
} from "../../constants/keyboard-constants.js";
import { virtualKeyboard } from "../../keyboard-controler/keyboard-controler.js";
import {
  ATTR_STATES,
  CHECK_STATES,
  CLOSED,
  EDIT_MODES,
  HIDDEN,
  INACTIVE,
  SEARCH_MODE,
} from "../../constants/todo-constants.js";
import { getRepetitiveElements } from "./shared-entering-edit-or-description-modes-ui.js";
import { closeKeyboard } from "../../keyboard-view/closeKeyboardOnBodyClick.js";
import { updateTextEditor } from "../../keyboard-view/keyboard-caret-positioning.js";
import { appStateUi } from "../todo-states/states.js";
import { keyboardUiState } from "../../keyboard-view/keyboard-states/states.js";
import { loadKeyBoardPosition } from "../../keyboard-view/reposition-keyboard.js";

const renderUnrelatedElements = () => {
  const unrelatedEls = document.querySelectorAll(
    `[${CHECK_STATES.UNRELATED_ELS}]`,
  );

  if (unrelatedEls)
    unrelatedEls.forEach((unrelatedEls) => {
      delete unrelatedEls.dataset[ATTR_STATES.UNRELATED_ELS];
    });

  if (appStateUi.searchMode === SEARCH_MODE) {
    elements.unrelatedKeyboardOptions.forEach(
      (fade) =>
        (fade.dataset[ATTR_STATES.UNRELATED_ELS] = HIDDEN.UNRELATED_ELS),
    );
    elements.inputElement.dataset[KEYBOARD_STATES.INPUT_IN_SEARCH_MODE] = "";
  }
};

const putInputElementWhereThatWas = () => {
  appStateUi.searchMode === SEARCH_MODE
    ? elements.exitSearchModebtn.after(elements.inputElement)
    : elements.circleEl.after(elements.inputElement);
};

const cleanupEditModeUi = (toolbar) => {
  if (!toolbar) return;
  const repetitiveElements = getRepetitiveElements(toolbar);
  if (!repetitiveElements.taskTextEl) return;
  const taskEl = repetitiveElements.taskTextEl;
  delete taskEl.dataset[ATTR_STATES.TASK_TEXT_STATE];
  delete taskEl.dataset[ATTR_STATES.TASK_TEXT_ACTIVE];
  putInputElementWhereThatWas();
};

const cleanupDescriptioinModeUi = (toolbar) => {
  if (!toolbar) return;
  const repetitiveElements = getRepetitiveElements(toolbar);
  if (!repetitiveElements.description) return;
  const descriptionEl = repetitiveElements.description;
  delete descriptionEl.dataset[ATTR_STATES.DESCRIPTION_STATE];
  delete descriptionEl.dataset[ATTR_STATES.DESCRIPTION_ACTIVE];
  putInputElementWhereThatWas();
};

const deactiviateToolbar = (toolbar) => {
  if (!toolbar) return;
  toolbar.dataset[ATTR_STATES.TASK_TOOLBAR] = CLOSED.TASK_TOOLBAR;
  delete toolbar.dataset[ATTR_STATES.TOOLBAR_FULL_HEIGHT];

  const repetitiveElements = getRepetitiveElements(toolbar);
  const actionButtonsContainer = repetitiveElements.actionButtonsContainer;
  const activeSaveButton = repetitiveElements.activeSaveBtn;
  const activeMenu = repetitiveElements.activeManu;

  if (actionButtonsContainer && activeSaveButton && activeMenu) {
    actionButtonsContainer.dataset[ATTR_STATES.ACTION_BUTTONS_CON] =
      HIDDEN.ACTION_BUTTONS_CON;
    activeSaveButton.disabled = true;
    delete activeSaveButton.dataset[ATTR_STATES.SAVE_BUTTON_ACTIVE];
    // if menu wass open close it
    activeMenu.dataset[ATTR_STATES.TASK_MENU] = CLOSED.TASK_MENU;
  }

  if (!repetitiveElements.description || !repetitiveElements.taskTextEl) return;
  const description = repetitiveElements.description;

  if (
    description.textContent.trim() === "" ||
    description.textContent === PLACEHOLDERS.DESCRIPTION
  ) {
    description.parentElement.classList.remove("pd");
    description.textContent = "";
  } else if (
    description.textContent !== PLACEHOLDERS.DESCRIPTION ||
    description.textContent.trim() !== ""
  )
    description.parentElement.classList.add("pd");

  const removeToolbarOverlay = toolbar.previousElementSibling;
  if (removeToolbarOverlay)
    removeToolbarOverlay.dataset[ATTR_STATES.TOOLBAR_OVERLAY] =
      INACTIVE.TOOLBAR_OVERLAY;
};

// Restores the user's unsubmitted task draft after leaving edit mode.
/* Discards any edits made to an existing task and reinserts the previously saved draft into the input field. */
const restoreDraftBackupAfterEditMode = () => {
  const input = elements.inputElement;
  const savedData = JSON.parse(
    localStorage.getItem(LOCAL_STORAGE_KEYS.TEXT_EDITOR),
  );

  if ((savedData.draftedNewTask ?? "").length > 0) {
    const caret = ensureCaret(input);
    virtualKeyboard.caretManeger.text = savedData.draftedNewTask;
    virtualKeyboard.caretManeger.caretPosition = savedData.caretPosition;
    updateTextEditor(input, caret);
    delete input.dataset[KEYBOARD_STATES.INPUT_CARET];
    saveInputText();
  } else {
    input.textContent = "";
    ensurePlaceholder(input);
    saveInputText();
    virtualKeyboard.resetCaretState();
  }
  updateEditorState("appState", null);
  virtualKeyboard.updateAutoCaps();

  loadKeyBoardPosition();
};

const resetOtherPartsAsWell = () => {
  // if tasks are edited in search mode remain in search mode after save or exit
  appStateUi.searchMode === SEARCH_MODE
    ? (keyboardUiState.activePlaceholder = SEARCH_MODE)
    : (keyboardUiState.activePlaceholder = PLACEHOLDERS.ENTER_TASK);
  restoreDraftBackupAfterEditMode();
  disableSubmitIfInputEmpty();
  closeKeyboard();
  appStateUi.activeMode = EDIT_MODES.NO_MODES;
};

export const cleanupDescriptionUi = (toolbar, event) => {
  cleanupDescriptioinModeUi(toolbar);
  deactiviateToolbar(toolbar);
  renderUnrelatedElements(toolbar);
  resetOtherPartsAsWell(event);
};

export const cleanupEditUi = (toolbar, event) => {
  cleanupEditModeUi(toolbar);
  deactiviateToolbar(toolbar);
  renderUnrelatedElements(toolbar);
  resetOtherPartsAsWell(event);
};

export const cleanupDescriptionAndEditUi = (toolbar, event) => {
  cleanupDescriptioinModeUi(toolbar);
  cleanupEditModeUi(toolbar);
  deactiviateToolbar(toolbar);
  renderUnrelatedElements(toolbar);
  resetOtherPartsAsWell(event);
};
