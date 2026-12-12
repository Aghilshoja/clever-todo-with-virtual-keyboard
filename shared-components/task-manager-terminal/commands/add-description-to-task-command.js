import { ATTR } from "../../../constants/todo-constants.js";
import { lists } from "../../../todos-controller/todos-controller.js";
import { appStateUi } from "../../todo-states/states.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const addDescriptionToAnExistingTask = (command, optionFunction) => {
  const { missingRequiredArguments, taskNotFound } =
    errorMessages.addTaskToExistingOne;

  const taskId = command.taskText;
  const newDescription = command.description;

  if (!taskId || !newDescription) {
    playFailureSound();
    return moveToNextCommandLine(missingRequiredArguments);
  }

  appStateUi.taskId = taskId;
  const sectionElement = getSectionContainerOfCurrentTask(taskId);
  const task = lists.default.getTask(taskId, sectionElement?.dataset.id);

  if (!task || !task.text) {
    playFailureSound();
    return moveToNextCommandLine(taskNotFound);
  }

  const taskElement = document.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskId}"]`,
  );
  if (taskElement) taskElement.remove();

  optionFunction(task.text, newDescription);
  moveToNextCommandLine("");
  playSuccessSound();
};
