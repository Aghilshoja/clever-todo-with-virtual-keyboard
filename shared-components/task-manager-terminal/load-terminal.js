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
  const commandLine = document.createElement("div");
  commandLine.className = "terminal__line";
  commandLine.dataset.commandLineId = lists.default.generateId();
  commandLine.setAttribute(ATTR.COMMAND_LINE, "");

  const prompt = document.createElement("span");
  prompt.className = "terminal__prompt";
  prompt.setAttribute("data-terminal-prompt", "");
  prompt.textContent = "CTM/lists/default";

  const path = document.createElement("span");
  path.className = "terminal__path";
  path.textContent = "~ $";

  commandLine.append(prompt, path);

  appStateUi.commandLineInfo.id = commandLine.dataset.commandLineId;

  return commandLine;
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
