import {
  KEYBOARD_STATES,
  PLACEHOLDERS,
  TERMINAL,
} from "../../constants/keyboard-constants.js";
import {
  ACTIVE,
  ATTR,
  ATTR_STATES,
  INACTIVE,
  VISIBLE,
} from "../../constants/todo-constants.js";
import { virtualKeyboard } from "../../keyboard-controler/keyboard-controler.js";
import { removeUnrelatedKeyboardOptions } from "../../keyboard-view/build-keyboard-ui.js";
import {
  ensurePlaceholder,
  scrollInputToBottom,
} from "../../keyboard-view/keyboard-input-behavior.js";
import { keyboardUiState } from "../../keyboard-view/keyboard-states/states.js";
import { elements } from "../../todos-controller/todos-controller.js";
import { loadDraftedInputText } from "../save-drafted-text-input-to-local-storage.js";

const keyboardDefaultLayout = () => {
  virtualKeyboard.setLang("en");
};

const saveTerminalVisiblity = () => {
  const isTerminalVisible =
    elements.terminalVisibilityToggler.dataset.isVisible === "true";
  localStorage.setItem(
    "terminal-visibility",
    JSON.stringify({ terminalVisibility: String(isTerminalVisible) }),
  );
};

const hideTerminal = () => {
  elements.terminalContainer.dataset[ATTR_STATES.TERMINAL_SECTION] =
    INACTIVE.TERMINAL_SECTION;
  elements.terminalVisibilityToggler.dataset.isVisible = "false";
  elements.terminalVisibilityToggler.setAttribute("data-active", "false");
  elements.terminalVisibilityToggler.setAttribute("aria-pressed", "false");
  keyboardDefaultLayout();
  elements.unrelatedKeyboardOptions.forEach(
    (fade) => (fade.dataset[ATTR_STATES.UNRELATED_ELS] = VISIBLE.UNRELATED_ELS),
  );

  delete elements.inputElement.dataset[KEYBOARD_STATES.TERMINAL_CURSOR];
  elements.circleEl.after(elements.inputElement);

  const inputParent = elements.inputElement.parentElement;
  if (inputParent) inputParent.before(elements.contextMenu);

  elements.contextMenu.dataset[KEYBOARD_STATES.CONTEXT_MENU_NON_TERMINAL] = "";

  virtualKeyboard.resetCaretState();
  keyboardUiState.activePlaceholder = PLACEHOLDERS.ENTER_TASK;
  elements.inputElement.textContent = "";
  ensurePlaceholder(elements.inputElement);

  loadDraftedInputText();
  scrollInputToBottom();
};

const showTerminal = () => {
  elements.terminalContainer.dataset[ATTR_STATES.TERMINAL_SECTION] =
    ACTIVE.TERMINAL_SECTION;
  elements.terminalVisibilityToggler.dataset.isVisible = "true";
  elements.terminalVisibilityToggler.setAttribute("data-active", "true");
  elements.terminalVisibilityToggler.setAttribute("aria-pressed", "true");

  keyboardUiState.activePlaceholder = TERMINAL.TERMINAL_MODE;
  virtualKeyboard.setLang("terminalEn");
  removeUnrelatedKeyboardOptions();
  const commandLineEls = [
    ...document.querySelectorAll(`[${ATTR.COMMAND_LINE}]`),
  ];

  const lastCommandLine = commandLineEls.at(-1);

  if (lastCommandLine) {
    lastCommandLine.appendChild(elements.inputElement);
    lastCommandLine.before(elements.contextMenu);
    elements.contextMenu.dataset[KEYBOARD_STATES.CONTEXT_MENU_IN_TERMINAL] = "";

    elements.inputElement.dataset[KEYBOARD_STATES.TERMINAL_CURSOR] = "";
  }

  elements.inputElement.textContent = "";
  ensurePlaceholder(elements.inputElement);

  loadDraftedInputText();
};

export const toggleTerminalActivation = () => {
  const isTerminalActive =
    elements.terminalContainer.dataset[ATTR_STATES.TERMINAL_SECTION] ===
    ACTIVE.TERMINAL_SECTION;

  if (isTerminalActive) hideTerminal();
  else showTerminal();

  saveTerminalVisiblity();
};

export const deactivateTerminal = () => {
  toggleTerminalActivation();
};

export const loadTerminalVisibility = () => {
  let storedTerminalVisibility = JSON.parse(
    localStorage.getItem("terminal-visibility"),
  );

  if (!storedTerminalVisibility) return;

  const WAS_TERMINAL_VISIBLE = "true";

  if (storedTerminalVisibility.terminalVisibility === WAS_TERMINAL_VISIBLE) {
    showTerminal();
  } else hideTerminal();
};
