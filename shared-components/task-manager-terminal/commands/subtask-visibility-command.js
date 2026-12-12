import { lists } from "../../../todos-controller/todos-controller.js";
import { toggleSubtaskExpansion } from "../../subtask/toggle-subtask-visibility.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const handleSubtaskVisibilityCommand = (command) => {
  const taskId = command.option;
  const { taskNotFound, missingSubTaskId } = errorMessages.subTaskError;

  if (!taskId) {
    playFailureSound();
    return moveToNextCommandLine(missingSubTaskId);
  }

  const sectionElement = getSectionContainerOfCurrentTask(taskId);
  const task = lists.default.getTask(taskId, sectionElement?.dataset.id);

  if (!task) {
    playFailureSound();
    return moveToNextCommandLine(taskNotFound(taskId));
  }

  toggleSubtaskExpansion(taskId);
  moveToNextCommandLine("");
  playSuccessSound();
};
