import { appStateUi } from "../../todo-states/states.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const addTaskToSection = (command, operationGroup) => {
  const { missingTaskText } = errorMessages.addTaskToSectionError;
  if (command.taskText) {
    appStateUi.sectionId = command.taskText;
    const addTaskToSectionFunction = operationGroup[command.option];

    if (typeof addTaskToSectionFunction === "function") {
      if (command.description) {
        addTaskToSectionFunction(command.description, command.date);
        moveToNextCommandLine("");
        playSuccessSound();
      } else {
        moveToNextCommandLine(missingTaskText);
        playFailureSound();
      }
    }
  } else {
    const { missingTaaskId } = errorMessages.addTaskToSectionError;
    moveToNextCommandLine(missingTaaskId);
    playFailureSound();
  }
};
