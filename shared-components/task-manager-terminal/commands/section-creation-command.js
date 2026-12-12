import { TERMINAL } from "../../../constants/keyboard-constants.js";
import {
  ADD_SECTION,
  ATTR,
  ATTR_STATES,
  HIDDEN,
} from "../../../constants/todo-constants.js";
import { keyboardUiState } from "../../../keyboard-view/keyboard-states/states.js";
import { elements, lists } from "../../../todos-controller/todos-controller.js";
import { appStateUi } from "../../todo-states/states.js";
import { errorMessages, guidanceMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const handleCreateSectionCommand = (command, createSectionFunction) => {
  const { missingOption, missingSectionName } = errorMessages.sectionError;
  const { nextStep } = guidanceMessages.sectionInfo;
  if (!createSectionFunction) {
    playFailureSound();
    return moveToNextCommandLine(missingOption);
  }

  if (!command.taskText) {
    playFailureSound();
    return moveToNextCommandLine(missingSectionName);
  }

  appStateUi.sectionObject = {
    id: lists.default.generateId(),
    sectionName: command.taskText,
    description: command.description || "",
    tasks: [],
  };
  appStateUi.addSectionMode = ADD_SECTION.SECTION;

  moveToNextCommandLine(nextStep(appStateUi.sectionObject.id));
  createSectionFunction();
  elements.unrelatedKeyboardOptions.forEach(
    (fade) => (fade.dataset[ATTR_STATES.UNRELATED_ELS] = HIDDEN.UNRELATED_ELS),
  );

  const lastCommandEl = [
    ...document.querySelectorAll(`[${ATTR.COMMAND_LINE}]`),
  ].at(-1);

  if (lastCommandEl) lastCommandEl.appendChild(elements.inputElement);
  elements.inputElement.textContent = "";
  playSuccessSound();
  keyboardUiState.activePlaceholder = TERMINAL.TERMINAL_MODE;
};
