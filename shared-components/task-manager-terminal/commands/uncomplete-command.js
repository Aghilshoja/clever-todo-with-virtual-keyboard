import { lists } from "../../../todos-controller/todos-controller.js";
import { uncompleteSingleTask } from "../../move-task-rrom-completed-to-active.js";
import { appStateUi } from "../../todo-states/states.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const handleUncompleteCommand = (command) => {
  const taskId = command.option;

  const { taskNotFound, alreadyActive, missingId } =
    errorMessages.uncompletionError;
  if (!taskId) {
    playFailureSound();
    return moveToNextCommandLine(missingId);
  }

  appStateUi.taskId = taskId;

  const sectionElement = getSectionContainerOfCurrentTask(taskId);
  const task = lists.default.getTask(taskId, sectionElement?.dataset.id);

  if (!task) {
    playFailureSound();
    return moveToNextCommandLine(taskNotFound(taskId));
  }

  if (!task.isCompleted) {
    playFailureSound();
    return moveToNextCommandLine(alreadyActive(task.text));
  }

  uncompleteSingleTask(taskId);
  moveToNextCommandLine("You can undo it by running clever undo");
  playSuccessSound();
};
