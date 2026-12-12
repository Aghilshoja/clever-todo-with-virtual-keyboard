import { lists } from "../../../todos-controller/todos-controller.js";
import { appStateUi } from "../../todo-states/states.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import { moveToNextCommandLine } from "../terminal-ui.js";

export const undoCompletedOrUncompletedTask = (operationGroup) => {
  const sectionElement = getSectionContainerOfCurrentTask(appStateUi.taskId);
  const task = lists.default.getTask(
    appStateUi.taskId,
    sectionElement?.dataset.id,
  );

  if (!task) {
    playFailureSound();
    const { taskNotFound } = errorMessages.undoError;
    return moveToNextCommandLine(taskNotFound);
  }
  const status = task?.isCompleted === false ? "uncompleted" : "completed";

  if (typeof operationGroup === "function") {
    operationGroup(status);
  }
  moveToNextCommandLine("");
  appStateUi.taskId = null;
  playSuccessSound();
};
