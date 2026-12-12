import {
  ATTRIBUTES,
  KEYBOARD_ACTIONS,
  TERMINAL,
} from "../../constants/keyboard-constants.js";
import { virtualKeyboard } from "../../keyboard-controler/keyboard-controler.js";
import { showDateKeyboard } from "../../shared-components/costume-calendar/show-date-keyboard.js";
import { closeKeyboard } from "../closeKeyboardOnBodyClick.js";
import { positionCaret } from "../keyboard-caret-positioning.js";
import {
  cancelPointer,
  moveBackspacePointer,
  pressBackspace,
  releaseBackspace,
  typeIntoInput,
} from "../keyboard-input-behavior.js";
import {
  handledragEnd,
  handledragEnter,
  handledraggeingKey,
  handledragLeave,
  handleKeyDrop,
} from "../keyboard-key-reorder.js";
import { handleSpaceBar } from "../keyboard-spacebar.js";
import { toggleKeyboard } from "../toggle-keyboard.js";
import { elements } from "../../todos-controller/todos-controller.js";
import { keyboardUiState } from "../keyboard-states/states.js";
import {
  hideKeyPreview,
  renderKeyPreviewPopup,
  updatePreviewOnPointerMove,
} from "../keyboard-feedback-overlay.js";
import {
  handleKeyboardDragEnd,
  handleKeyboardDragStart,
  handleKeyboardMove,
} from "../reposition-keyboard.js";
import { operateOnTasksByterminal } from "../../shared-components/task-manager-terminal/handle-terminal-interaction.js";
import {
  createResizeHandles,
  handleKeyboardResizeEnd,
  handleKeyboardResizeMove,
  handleKeyboardResizeStart,
} from "../resize-keyboard.js";
import {
  resetKeyboardPosition,
  resetKeyboardSize,
} from "../../app-settings/reset-settings-to-default.js";
import { initializeAudio } from "../../shared-components/task-manager-terminal/terminal-sound.js";
import {
  cancelPendingLongPress,
  dismissContextMenuOnOutsideClick,
  insertClipboardTextAtCaret,
  startLongPressToRevealPaste,
} from "../handle-pasting-text.js";

const registerDragAndDropListeners = () => {
  elements.keyboardContainer.addEventListener("dragenter", handledragEnter);
  elements.keyboardContainer.addEventListener("dragleave", handledragLeave);
  elements.keyboardContainer.addEventListener("dragend", handledragEnd);
  elements.keyboardContainer.addEventListener("drop", handleKeyDrop);
  elements.keyboardContainer.addEventListener("dragstart", handledraggeingKey);

  elements.keyboardContainer.addEventListener("dragover", (e) => {
    e.preventDefault();
  });
};

const registerKeyboardListeners = () => {
  document.addEventListener("click", (e) => {
    const isTerminalActive =
      keyboardUiState.activePlaceholder === TERMINAL.TERMINAL_MODE;

    if (e.target.closest(`[${KEYBOARD_ACTIONS.SWITCH_TO_FA}]`)) {
      if (isTerminalActive) virtualKeyboard.setLang("terminalFa");
      else virtualKeyboard.setLang("fa");
    }

    if (e.target.closest(`[${KEYBOARD_ACTIONS.SWITCH_TO_EN}]`)) {
      if (isTerminalActive) virtualKeyboard.setLang("terminalEn");
      else virtualKeyboard.setLang("en");
    }

    if (e.target.closest(`[${KEYBOARD_ACTIONS.SWITCH_TO_SYM}]`)) {
      if (isTerminalActive) virtualKeyboard.setLang("terminalSymbolsPage1");
      else virtualKeyboard.setLang("symbolsPage1");
    }

    if (e.target.closest(`[${KEYBOARD_ACTIONS.FIRST_SYMBOLS_PAGE}]`)) {
      if (isTerminalActive) virtualKeyboard.setLang("terminalSymbolsPage2");
      else virtualKeyboard.setLang("symbolsPage2");
    }

    if (e.target.closest(`[${KEYBOARD_ACTIONS.SECOND_SYMBOLS_PAGE}]`)) {
      if (isTerminalActive) virtualKeyboard.setLang("terminalSymbolsPage1");
      else virtualKeyboard.setLang("symbolsPage1");
    }

    if (e.target.closest(`[${KEYBOARD_ACTIONS.SHIFT_KEY}]`)) {
      virtualKeyboard.currentCapsLock();
    }

    if (e.target.closest(`[data-action="enter-task"]`)) {
      operateOnTasksByterminal();
    }

    if (e.target.closest(`[${KEYBOARD_ACTIONS.NEXT}]`))
      virtualKeyboard.triggerNextHandler();

    const newLineKey = e.target.closest(`[${KEYBOARD_ACTIONS.ADD_NEW_LINE}]`);
    const regularKey = e.target.closest(`[${ATTRIBUTES.REGULAR_KEY}]`);

    if (regularKey || newLineKey) {
      const text = newLineKey ? "\n" : regularKey.textContent;
      typeIntoInput(text);
      virtualKeyboard.onKeyPressed();
    }
  });

  elements.inputElement.addEventListener("click", (e) => {
    positionCaret(e);
    showDateKeyboard();
    initializeAudio();
  });

  elements.inputElement.addEventListener(
    "pointerdown",
    startLongPressToRevealPaste,
  );
  elements.inputElement.addEventListener("pointerup", cancelPendingLongPress);
  elements.inputElement.addEventListener(
    "pointercancel",
    cancelPendingLongPress,
  );

  elements.pasteButton.addEventListener("click", insertClipboardTextAtCaret);

  elements.inputElement.addEventListener(
    "click",
    dismissContextMenuOnOutsideClick,
  );

  elements.keyboardDismissOverlay.addEventListener("click", closeKeyboard);
  elements.mainPageNewTask.addEventListener("click", toggleKeyboard);
  elements.keyboardContainer.addEventListener("click", handleSpaceBar);
  elements.resetKeyboardPositionEl.addEventListener(
    "click",
    resetKeyboardPosition,
  );

  elements.resetKeyboardSizeEl.addEventListener("click", resetKeyboardSize);
};

const registerKeyboardPointerListeners = () => {
  elements.keyboardContainer.addEventListener("pointerdown", (e) => {
    if (e.target.closest(`[${ATTRIBUTES.REGULAR_KEY}]`)) {
      keyboardUiState.currentPreviewKey = e.target;
      renderKeyPreviewPopup(e.target);

      keyboardUiState.dragStartTimer = setTimeout(() => {
        keyboardUiState.currentPreviewKey.draggable = true;
      }, 300);
    }
  });

  elements.keyboardContainer.addEventListener("pointerup", hideKeyPreview);

  elements.keyboardContainer.addEventListener(
    "pointermove",
    updatePreviewOnPointerMove,
  );

  elements.keyboardContainer.addEventListener("pointerleave", () => {
    if (keyboardUiState.currentPreviewKey) {
      if (keyboardUiState.previewFeedbackTimer) {
        clearTimeout(keyboardUiState.previewFeedbackTimer);
        keyboardUiState.previewFeedbackTimer = null;
      }
      hideKeyPreview();
      keyboardUiState.currentPreviewKey = null;
    }
  });

  elements.keyboardContainer.addEventListener("pointerdown", pressBackspace);
  elements.keyboardContainer.addEventListener("pointerup", releaseBackspace);
  elements.keyboardContainer.addEventListener("pointercancel", cancelPointer);
  elements.keyboardContainer.addEventListener(
    "pointermove",
    moveBackspacePointer,
  );

  elements.keyboardSection.addEventListener("pointerdown", (e) => {
    if (
      e.target.closest('[data-action="drag-keyboard"]') ||
      e.target.closest(`[${ATTRIBUTES.INPUT}]`)
    ) {
      handleKeyboardDragStart(e);
    }
  });

  elements.keyboardSection.addEventListener("pointermove", handleKeyboardMove);

  elements.keyboardSection.addEventListener("pointerup", handleKeyboardDragEnd);

  elements.keyboardSection.addEventListener(
    "pointercancel",
    handleKeyboardDragEnd,
  );

  elements.keyboardSection.addEventListener(
    "lostpointercapture",
    handleKeyboardDragEnd,
  );

  createResizeHandles();

  elements.keyboardSection.addEventListener(
    "pointerdown",
    handleKeyboardResizeStart,
  );

  window.addEventListener("pointermove", handleKeyboardResizeMove);

  window.addEventListener("pointerup", handleKeyboardResizeEnd);

  window.addEventListener("pointercancel", handleKeyboardResizeEnd);
};

export {
  registerDragAndDropListeners,
  registerKeyboardListeners,
  registerKeyboardPointerListeners,
};
