import {
  KEYBOARD_STATES,
  TERMINAL,
} from "../../constants/keyboard-constants.js";
import { ATTR, TERMINAL_MODE } from "../../constants/todo-constants.js";
import { ensurePlaceholder } from "../../keyboard-view/keyboard-input-behavior.js";
import { keyboardUiState } from "../../keyboard-view/keyboard-states/states.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";

const addTerminalLine = () => {
  const terminalLine = `
   <div class="terminal__line" data-command-line-id="${lists.default.generateId()}" ${ATTR.COMMAND_LINE}>
            <span class="terminal__prompt" data-terminal-prompt
              >CTM/lists/default
              </span
            >
            <span class="terminal__path">~ $
            </span>
          </div>
         `;

  const template = document.createElement("div");

  template.innerHTML = terminalLine;
  const commandLine = template.querySelector(`[${ATTR.COMMAND_LINE}]`);

  if (commandLine)
    appStateUi.commandLineInfo.id = commandLine.dataset.commandLineId;

  return template.firstElementChild;
};
const moveInputElementToTerminalView = () => {
  appStateUi.terminalMode = TERMINAL_MODE;
  const terminalLineEl = addTerminalLine();
  elements.terminalBody.append(terminalLineEl);

  terminalLineEl.appendChild(elements.inputElement);

  keyboardUiState.activePlaceholder = TERMINAL.TERMINAL_MODE;

  elements.inputElement.textContent = "";
  ensurePlaceholder(elements.inputElement);
  elements.inputElement.dataset[KEYBOARD_STATES.TERMINAL_INPUT_INLINE] = "";
  elements.inputElement.dataset[KEYBOARD_STATES.TERMINAL_CURSOR] = "";
};

export { moveInputElementToTerminalView };
