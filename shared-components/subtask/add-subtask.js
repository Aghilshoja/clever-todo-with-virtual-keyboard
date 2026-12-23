import {
  ACTIONS,
  ATTR,
  ATTR_STATES,
  CHECK_STATES,
  HIDDEN,
  HIGHLIGHT_SELECTED_TASK,
  SEARCH_MODE,
  VISIBLE,
} from "../../constants/todo-constants.js";
import { lists } from "../../todos-controller/todos-controller.js";
import { renderTask } from "../render-tasks.js";
import { appStateUi } from "../todo-states/states.js";

export const renderSubtaskInItsParentToolbar = (
  parentTaskEl,
  subtaskEl,
  operationType,
) => {
  const subTaskElCopy = subtaskEl.cloneNode(true);
  delete subTaskElCopy.dataset[ATTR_STATES.SUBTASKS];
  const nestingIndentEl = subTaskElCopy.querySelector(
    `[${ATTR.SUBTASK_INDENT}]`,
  );
  if (nestingIndentEl) nestingIndentEl.style.marginLeft = "0";

  const subtasksContainer = parentTaskEl.querySelector(
    `[${ATTR.SUBTASKS_CONTAINER}]`,
  );

  if (!subtasksContainer) return;

  if (
    operationType === "completion" ||
    operationType === "duplication" ||
    operationType === "search"
  ) {
    subtasksContainer.appendChild(subTaskElCopy);
  } else subtasksContainer.prepend(subTaskElCopy);
};

export const handleMaxSubTaskLimit = (subTaskEl, depth) => {
  const MAX_LIMIT = 4;
  if (depth === MAX_LIMIT) {
    const subTaskBtn = subTaskEl.querySelector(`[${ACTIONS.SUB_TASK}]`);
    if (subTaskBtn) subTaskBtn.remove();
  }
};

const showSubTaskToggler = (parentTaskEl) => {
  const mainSubTasksTogglerContainer = parentTaskEl.querySelector(
    `[${ATTR.MAIN_SUBTASK_TOGGLER_CONTAINER}]`,
  );

  if (!mainSubTasksTogglerContainer) return;

  const subTaskTogglerBtn = mainSubTasksTogglerContainer.querySelector(
    `[${ACTIONS.SUBTASK_TOGGLER}]`,
  );

  if (subTaskTogglerBtn) {
    subTaskTogglerBtn.dataset[ATTR_STATES.MAIN_SUBTASK_TOGGLER] =
      VISIBLE.SUBTASK_TOGGLER;
  }

  const toolbarSubTaskTogglerEl = parentTaskEl.querySelector(
    `[${ACTIONS.TOOLBAR_SUBTASKS_TOGGLER}]`,
  );

  if (toolbarSubTaskTogglerEl) {
    toolbarSubTaskTogglerEl.dataset[ATTR_STATES.TOOLBAR_SUBTASK_TOGGLER] =
      VISIBLE.SUBTASK_TOGGLER;
  }
};

const renderSubtask = (subTaskOb, parentTaskEl) => {
  const template = document.createElement("ul");
  template.innerHTML = renderTask(subTaskOb);

  const taskItem = template.firstElementChild;

  taskItem.dataset.parentTaskId = subTaskOb.parentTaskId;
  taskItem.dataset[ATTR_STATES.SUBTASKS] = VISIBLE.SUBTASKS;

  const depth = lists.default.getSubtaskDepth(appStateUi.taskId);

  handleMaxSubTaskLimit(taskItem, depth);

  const nestingIndentEl = taskItem.querySelector(`[${ATTR.SUBTASK_INDENT}]`);

  if (nestingIndentEl) {
    nestingIndentEl.style.marginLeft = `${depth}rem`;
  }

  parentTaskEl ??= document.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${appStateUi.taskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

  if (!parentTaskEl) return;

  showSubTaskToggler(parentTaskEl);

  return {
    parentTaskEl,
    taskItem,
  };
};

const getSelectedTask = () =>
  document.querySelector(
    `[${CHECK_STATES.SELECTED_TASK}='${HIGHLIGHT_SELECTED_TASK.SELECTED}']`,
  );

const updateSubtaskVisibility = (parentTaskEl, taskItem) => {
  const COLLAPSED = "collapsed";

  taskItem.dataset[ATTR_STATES.SUBTASKS] =
    parentTaskEl.getAttribute("data-sub-tasks-expanded") === COLLAPSED
      ? HIDDEN.SUBTASKS
      : VISIBLE.SUBTASKS;
};

export const addSubtask = (taskText) => {
  const selectedTask = getSelectedTask();
  // Override the parent task ID when adding a subtask to a selected task.
  if (selectedTask) appStateUi.taskId = selectedTask.dataset.id;

  const subtask = lists.default.addSubTask(
    appStateUi.taskId,
    taskText,
    appStateUi.sectionId,
  );

  if (appStateUi.searchMode === SEARCH_MODE) {
    const bothRepresentation = document.querySelectorAll(
      `[${ATTR.TASK_ITEM}][data-id="${subtask.parentTaskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
    );

    bothRepresentation.forEach((taskEl) => {
      const { taskItem } = renderSubtask(subtask, taskEl);

      updateSubtaskVisibility(taskEl, taskItem);

      taskEl.after(taskItem);

      renderSubtaskInItsParentToolbar(taskEl, taskItem);
    });
  } else {
    const { parentTaskEl, taskItem } = renderSubtask(subtask);

    updateSubtaskVisibility(parentTaskEl, taskItem);

    parentTaskEl.after(taskItem);

    renderSubtaskInItsParentToolbar(parentTaskEl, taskItem);
  }
};
