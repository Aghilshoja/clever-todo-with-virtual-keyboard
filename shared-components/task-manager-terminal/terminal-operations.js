import { lists } from "../../todos-controller/todos-controller.js";
import { addTaskToSection } from "../sections/add-task-to-section.js";
import { saveSection } from "../sections/section-form.js";
import { hideOrShowCompletedTasks } from "../show-or-hide-completed-tasks.js";
import { undoCompletedTask } from "../undo-completed-task.js";
import { undoUncompletedTask } from "../undo-uncompleted-task.js";
import { handleSubtaskCommand } from "./commands/add-subtask-command.js";
import { handleCompleteCommand } from "./commands/complete-command.js";
import { handleDeleteCommand } from "./commands/delete-command.js";
import { handleDuplicationCommand } from "./commands/duplicate-command.js";
import { handleSubtaskVisibilityCommand } from "./commands/subtask-visibility-command.js";
import { handleUncompleteCommand } from "./commands/uncomplete-command.js";
import { clearEntireTerminal, renderHelpOutput } from "./terminal-ui.js";

const terminalOperations = {
  clever: {
    delete: {
      "-t": handleDeleteCommand,
      "--task": handleDeleteCommand,
    },
    complete: handleCompleteCommand,
    uncomplete: handleUncompleteCommand,
    add: {
      "-t": lists.default.addTask.bind(lists.default),
      "--task": lists.default.addTask.bind(lists.default),
      "-d": lists.default.addTask.bind(lists.default),
      "--description": lists.default.addTask.bind(lists.default),
      "-ts": addTaskToSection,
      "--task--section": addTaskToSection,
      "-sub": handleSubtaskCommand,
      "--subtask": handleSubtaskCommand,
    },
    help: renderHelpOutput,
    create: {
      "-s": saveSection,
      "--section": saveSection,
    },
    log: {
      "-dt": () => lists.default.tasks,
      "--default--tasks": () => lists.default.tasks,
      "--task--section": () => lists.default.sections,
      "-ts": () => lists.default.sections,
    },
    undo: (completionStatus) => {
      completionStatus === "completed"
        ? undoCompletedTask()
        : undoUncompletedTask();
    },
    toggle: hideOrShowCompletedTasks,
    history: {
      added: () => lists.default.taskHistory.addedTasks,
      deleted: () => lists.default.taskHistory.deletedTasks,
      completed: () => lists.default.taskHistory.completedTasks,
    },
    clear: clearEntireTerminal,
    duplicate: handleDuplicationCommand,
    "toggle-subtask": handleSubtaskVisibilityCommand,
  },
};

const errorMessages = {
  identifierError: (text) =>
    `Unkown identifier '${text}'.  did you mean 'clever'`,
  operationError: {
    noOperation: `Error: No operation specified.
Run 'clever help' to see available operations.`,
    unsupportedOperation: (operationName) =>
      `the ${operationName} operation is not supported`,
  },
  optionError: {
    noOption: (arg) =>
      `no option is provided ! options of ${arg} are (-t or --task) `,
    noTask: "no task is provided !",
    unsupportedOption: (optionName) =>
      `the ${optionName} option is not supported`,
  },
  completionError: {
    missingId:
      "To use 'clever complete', you need to specify a task ID. Run 'clever log' to see task IDs.",
    taskNotFound: (id) => `No task found with ID "${id}".`,
    alreadyCompleted: (task) => `the "${task}" TASK is already completed`,
  },
  uncompletionError: {
    missingId:
      "To use 'clever uncomplete', you need to specify a task ID. Run 'clever log' to see task IDs.",
    taskNotFound: (id) => `No task found with ID "${id}".`,
    alreadyActive: (task) => `the "${task}" TASK is already active`,
  },
  deleteError: {
    missingOption: "Missing required option. Use '-t' or '--task'.",
    missingTaskId:
      "To use 'clever delete', you need to specify a task ID. Run 'clever log' to see task IDs.",
    taskNotFound: (id) => `No task found with ID "${id}".`,
  },
  sectionError: {
    missingOption: "No option provided. Use '-s' or '--section'.",
    missingSectionName: "Please provide a section name",
  },
  addTaskToExistingOne: {
    missingRequiredArguments:
      "Usage: clever add -d taskId; task text;  description",
    taskNotFound: "invalid ID. run clever log  to get a valid id",
  },
  duplicateError: {
    missingTaskId:
      "To use 'clever duplicate', you need to specify a task ID. Run 'clever log' to see task IDs.",
    taskNotFound: (id) => `No task found with ID "${id}".`,
  },
  addTask: {
    missingTaskId:
      "To use 'clever add -sub or --subtask', you need to specify a task ID. Run 'clever log' to see task IDs.",
    taskNotFound: (id) => `No task found with ID "${id}".`,
    missingTaskText: "no subtask text is provided",
    invalidDAteFormat: `Invalid date format. Use YYYY-MM-DD or YYYY-MM-DD HH:mm (e.g. 2026-12-01 14:30).`,
  },
  subTaskError: {
    missingSubTaskId:
      "To use 'clever add -sub or --subtask', you need to specify a task ID. Run 'clever log' to see task IDs.",
    taskNotFound: (id) => `No task found with ID "${id}".`,
  },
  addTaskToSectionError: {
    missingTaskText: "task text is required",
    missingTaaskId: "section id is requred to add task to it",
  },
  undoError: {
    taskNotFound: "no task found",
  },
};

const guidanceMessages = {
  sectionInfo: {
    nextStep: (taskId) =>
      `To add a task to this newly created section, run: clever add -ts ${taskId}; task text; optional description;`,
  },
};

export { terminalOperations, errorMessages, guidanceMessages };
