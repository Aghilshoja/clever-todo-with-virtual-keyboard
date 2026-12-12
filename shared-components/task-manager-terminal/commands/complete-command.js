import { lists } from "../../../todos-controller/todos-controller.js";
import { completeSingleTask } from "../../complete-mode.js";
import { appStateUi } from "../../todo-states/states.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const handleCompleteCommand = (command) => {
  const taskId = command.option;
  const { missingId, taskNotFound } = errorMessages.completionError;
  if (!taskId) {
    playFailureSound();
    return moveToNextCommandLine(missingId);
  }
  const sectionElement = getSectionContainerOfCurrentTask(taskId);
  const task = lists.default.getTask(taskId, sectionElement?.dataset.id);

  if (!task) {
    playFailureSound();
    return moveToNextCommandLine(taskNotFound(taskId));
  }

  appStateUi.taskId = taskId;
  if (task.isCompleted) {
    playFailureSound();
    const { alreadyCompleted } = errorMessages.completionError;
    return moveToNextCommandLine(alreadyCompleted(task.text));
  }

  completeSingleTask(taskId);
  moveToNextCommandLine("You can undo it by running clever undo");
  playSuccessSound();
};
