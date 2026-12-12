import { appStateUi } from "../../todo-states/states.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const addATaskWithDateAndDescription = (command, optionFunction) => {
  const timestamp = command.date?.getTime?.() ?? null;
  const { invalidDAteFormat } = errorMessages.addTask;
  if (command.date === "") {
    optionFunction(
      command.taskText,
      command.description,
      timestamp,
      appStateUi.hasTime,
    );
    playSuccessSound();
    moveToNextCommandLine("");
  } else if (!Number.isFinite(timestamp)) {
    moveToNextCommandLine(invalidDAteFormat);
    playFailureSound();
  } else {
    optionFunction(
      command.taskText,
      command.description,
      timestamp,
      appStateUi.hasTime,
    );
    playSuccessSound();
    moveToNextCommandLine("");
  }
  appStateUi.hasTime = false;
};
