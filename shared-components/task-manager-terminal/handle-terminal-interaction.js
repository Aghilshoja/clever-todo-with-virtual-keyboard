import { ATTR } from "../../constants/todo-constants.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";
import { addDescriptionToAnExistingTask } from "./commands/add-description-to-task-command.js";
import { addATaskWithDateAndDescription } from "./commands/add-task-command.js";
import { addTaskToSection } from "./commands/add-task-to-section-command.js";
import { parseUserCommand } from "./commands/command-parser.js";
import { deleteTaskByTerminal } from "./commands/delete-command.js";
import { handleCreateSectionCommand } from "./commands/section-creation-command.js";
import { undoCompletedOrUncompletedTask } from "./commands/undo-command.js";
import { errorMessages, terminalOperations } from "./terminal-operations.js";
import { playFailureSound, playSuccessSound } from "./terminal-sound.js";
import {
  displayTasksInTerminal,
  moveToNextCommandLine,
} from "./terminal-ui.js";

export const getSectionContainerOfCurrentTask = (taskId) => {
  const taskElement = document.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

  return taskElement?.closest(`[${ATTR.SECTION_LIST}]`) || null;
};

const executeTerminalCommand = () => {
  if (appStateUi.deletionPending?.isPending) {
    deleteTaskByTerminal();
    return;
  }

  const rawInput = elements.inputElement.textContent;
  const command = parseUserCommand(rawInput);

  if (!command || !command.commandName) return;

  const commandName = command.commandName.toLowerCase();

  const commandGroup = terminalOperations[commandName];

  if (!Object.hasOwn(terminalOperations, commandName)) {
    playFailureSound();
    return moveToNextCommandLine(
      errorMessages.identifierError(command.commandName),
    );
  }

  const operationName = command.operation.toLowerCase();

  const operationGroup = commandGroup[operationName];

  if (!Object.hasOwn(commandGroup, operationName)) {
    const { noOperation, unsupportedOperation } = errorMessages.operationError;
    if (command.operation === "") {
      moveToNextCommandLine(noOperation);
    } else {
      moveToNextCommandLine(unsupportedOperation(command.operation));
    }

    playFailureSound();
    return;
  }

  if (command.operation === "help") {
    const helpEl = operationGroup();
    elements.terminalBody.appendChild(helpEl);
    moveToNextCommandLine("");
    playSuccessSound();
    return;
  }

  // get all tasks including sections , subtasks and main default tasks. so, no option is needed
  if (command.operation === "log" && command.option === "") {
    moveToNextCommandLine("");
    playSuccessSound();
    return displayTasksInTerminal(lists.default.getAllTasks());
  }

  // ——— Special commands ———
  if (command.operation === "complete") {
    const completeTask = operationGroup;
    if (typeof completeTask === "function") return completeTask(command);
  }

  if (command.operation === "toggle-subtask") {
    const toggleSubtaskVisibility = operationGroup;
    if (typeof toggleSubtaskVisibility === "function") {
      return toggleSubtaskVisibility(command);
    }
  }

  if (command.operation === "duplicate") {
    const duplicateTask = operationGroup;
    if (typeof duplicateTask === "function") return duplicateTask(command);
  }

  if (command.operation === "uncomplete") {
    const uncompleteTask = operationGroup;
    if (typeof uncompleteTask === "function") return uncompleteTask(command);
  }

  if (command.operation === "clear") {
    if (typeof operationGroup === "function") {
      playSuccessSound();
      const clearTerminal = operationGroup;
      clearTerminal();
      return;
    }
  }

  if (command.operation === "undo") {
    return undoCompletedOrUncompletedTask(operationGroup);
  }

  if (command.operation === "toggle") {
    if (typeof operationGroup === "function") {
      operationGroup();
    }
    moveToNextCommandLine("");
    playSuccessSound();
    return;
  }

  const optionFunction = operationGroup[command.option];

  if (!Object.hasOwn(operationGroup, command.option)) {
    const { noOption, unsupportedOption } = errorMessages.optionError;
    if (command.option === "") {
      moveToNextCommandLine(noOption(command.operation));
    } else {
      moveToNextCommandLine(unsupportedOption(command.option));
    }
    playFailureSound();
    return;
  }

  if (command.operation === "delete") {
    const deleteTask = optionFunction;
    if (typeof deleteTask === "function") return deleteTask(command);
  }

  if (command.operation === "create") {
    const createSection = operationGroup[command.option];
    if (typeof createSection === "function") {
      return handleCreateSectionCommand(command, createSection);
    }
  }

  if (command.operation === "history") {
    moveToNextCommandLine("");
    if (command.option === "added" && typeof optionFunction === "function") {
      displayTasksInTerminal(optionFunction(), `no added task history yet`);
      playSuccessSound();
    } else if (
      command.option === "deleted" &&
      typeof optionFunction === "function"
    ) {
      displayTasksInTerminal(optionFunction(), `no deleted task history`);
      playSuccessSound();
    } else if (
      command.option === "completed" &&
      typeof optionFunction === "function"
    ) {
      displayTasksInTerminal(optionFunction(), "no completed task history");
      playSuccessSound();
    } else {
      moveToNextCommandLine(
        errorMessages.optionError.noOption(command.operation),
      );
      playFailureSound();
    }
    return;
  }

  if (command.operation === "log") {
    if (command.option === "-dt" || command.option === "--default--tasks") {
      if (typeof optionFunction === "function") {
        moveToNextCommandLine("");
        displayTasksInTerminal(optionFunction(), `no default tasks yet`);
        playSuccessSound();
      }
    } else if (
      command.option === "--task--section" ||
      command.option === "-ts"
    ) {
      moveToNextCommandLine("");
      displayTasksInTerminal(optionFunction, `no section tasks yet`);
      playSuccessSound();
    }

    return;
  }
  // ——— Add task to section (-ts) ———
  if (
    command.operation === "add" &&
    (command.option === "-ts" || command.option === "--task--section")
  ) {
    return addTaskToSection(command, operationGroup);
  }

  if (command.option === "-d" || command.option === "--description") {
    if (typeof optionFunction === "function") {
      return addDescriptionToAnExistingTask(command, optionFunction);
    }
  }

  if (command.option === "-sub" || command.option === "--subtask") {
    const addSubtask = optionFunction;
    if (typeof addSubtask === "function") return addSubtask(command);
  }

  if (command.operation === "add" && command.taskText) {
    return addATaskWithDateAndDescription(command, optionFunction);
  }

  // Fallback

  const { optionError } = errorMessages;
  if (typeof optionError === "function")
    moveToNextCommandLine(errorMessages.optionError(command.operation));
};

const operateOnTasksByterminal = () => {
  executeTerminalCommand();
};

export { operateOnTasksByterminal };
