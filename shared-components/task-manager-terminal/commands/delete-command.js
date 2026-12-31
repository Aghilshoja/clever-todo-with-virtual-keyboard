import { ATTR } from "../../../constants/todo-constants.js";
import { virtualKeyboard } from "../../../keyboard-controler/keyboard-controler.js";
import { elements, lists } from "../../../todos-controller/todos-controller.js";
import { performDeletion } from "../../delete-mode.js";
import { appStateUi } from "../../todo-states/states.js";
import { getSectionContainerOfCurrentTask } from "../handle-terminal-interaction.js";
import { errorMessages } from "../terminal-operations.js";
import { playFailureSound, playSuccessSound } from "../terminal-sound.js";
import {
  appendExecutedCommandToPreviousLine,
  moveToNextCommandLine,
} from "../terminal-ui.js";

const clearLocalStorageAfterDeletion = () => {
  elements.inputElement.textContent = "";
  virtualKeyboard.resetCaretState();
  localStorage.removeItem(`text-editor-states`);
};

function handleDeleteCommand(command) {
  clearLocalStorageAfterDeletion();
  const taskId = command.taskText;
  const { missingOption, taskNotFound, missingTaskId } =
    errorMessages.deleteError;

  if (!command.option) {
    playFailureSound();
    return moveToNextCommandLine(missingOption);
  }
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

  const descendants = lists.default.getAllDescendants(task.id);
  const subtaskMessage =
    descendants.length > 0
      ? `with its ${descendants.length} ${descendants.length > 1 ? "subtasks" : "subtask"}`
      : "";

  const confirmationMsg = document.createElement("div");
  confirmationMsg.className = "terminal__confirmation-message";
  confirmationMsg.setAttribute(ATTR.TERMINAL_CONFIMATION_MSG_DELETE, "");

  const warning = document.createElement("span");
  warning.style.color = "red";
  warning.style.fontSize = "2rem";
  warning.textContent = "deletion can't be undone";

  const confirmationText = document.createElement("span");
  confirmationText.style.fontWeight = "900";
  confirmationText.style.color = "gold";
  confirmationText.textContent = `"${task.text}" ${subtaskMessage}`;

  confirmationMsg.append(
    warning,
    document.createElement("br"),
    "are you sure you wanna delete ",
    confirmationText,
    "? [yes/no]",
  );

  elements.terminalBody.appendChild(confirmationMsg);
  appendExecutedCommandToPreviousLine();
  elements.inputElement.textContent = "";
  confirmationMsg.after(elements.inputElement);

  appStateUi.deletionPending = {
    isPending: true,
    parentTask: task,
    descendants,
  };
}

const putInputTextAfterTerminalConfirmationMsg = () => {
  const lastTerminalConfirmationDeleteMsg = [
    ...document.querySelectorAll(`[${ATTR.TERMINAL_CONFIMATION_MSG_DELETE}]`),
  ].at(-1);

  const confirmationMsg = document.createElement("span");
  confirmationMsg.textContent = ` ${elements.inputElement.textContent} `;
  elements.inputElement.textContent = "";

  if (lastTerminalConfirmationDeleteMsg) {
    lastTerminalConfirmationDeleteMsg.appendChild(confirmationMsg);
  }
};

const deleteTaskByTerminal = () => {
  const pending = appStateUi.deletionPending;
  if (!pending?.isPending) return;

  const { descendants, parentTask } = pending;
  appStateUi.deletionPending = null;

  const answer = elements.inputElement.textContent.trim().toLowerCase();

  if (answer === "yes") {
    putInputTextAfterTerminalConfirmationMsg();
    const subtaskPart =
      descendants.length > 0
        ? ` with its ${descendants.length} ${descendants.length > 1 ? "subtasks" : "subtask"}`
        : "";

    moveToNextCommandLine(
      `Deleted "${parentTask.text}" task${subtaskPart} successfully.`,
    );
    performDeletion(parentTask.id);
    playSuccessSound();
  } else {
    putInputTextAfterTerminalConfirmationMsg();
    moveToNextCommandLine("Deletion canceled.");
    playFailureSound();
  }
};

export { deleteTaskByTerminal, handleDeleteCommand };
