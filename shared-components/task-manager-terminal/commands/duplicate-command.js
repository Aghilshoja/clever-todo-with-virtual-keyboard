import { ATTR } from "../../../constants/todo-constants.js";
import { lists } from "../../../todos-controller/todos-controller.js";
import { performTheTaskDuplication } from "../../duplicate-mode.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const handleDuplicationCommand = (command) => {
  const taskId = command.option;
  const { missingTaskId, taskNotFound } = errorMessages.duplicateError;
  if (!taskId) {
    playFailureSound();
    return moveToNextCommandLine(missingTaskId);
  }

  const sectionElement = getSectionContainerOfCurrentTask(taskId);
  const task = lists.default.getTask(taskId, sectionElement?.dataset.id);

  if (!task) {
    playFailureSound();
    return moveToNextCommandLine(taskNotFound(taskId));
  }

  const taskItem = document.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

  if (!taskItem) return;

  performTheTaskDuplication(taskItem, taskId);
  moveToNextCommandLine("");
  playSuccessSound();
};
