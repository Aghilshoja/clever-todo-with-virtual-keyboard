import { lists } from "../../../todos-controller/todos-controller.js";
import { addSubtask } from "../../subtask/add-subtask.js";
import { appStateUi } from "../../todo-states/states.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const handleSubtaskCommand = (command) => {
  const taskId = command.taskText;
  const taskText = command.description;
  const { missingTaskId, taskNotFound, missingTaskText } =
    errorMessages.addTask;

  if (!taskId) {
    playFailureSound();
    return moveToNextCommandLine(missingTaskId);
  }

  appStateUi.taskId = taskId;

  const sectionElement = getSectionContainerOfCurrentTask(taskId);
  const task = lists.default.getTask(taskId, sectionElement?.dataset.id);

  if (!task) {
    playFailureSound();
    return moveToNextCommandLine(taskNotFound(taskId));
  }

  if (taskText) {
    addSubtask(taskText);
    moveToNextCommandLine("");
    playSuccessSound();
  } else {
    moveToNextCommandLine(missingTaskText);
    playFailureSound();
  }
};
