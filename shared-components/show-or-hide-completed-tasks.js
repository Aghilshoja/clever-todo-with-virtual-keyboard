import { ATTR } from "../constants/todo-constants.js";
import { elements } from "../todos-controller/todos-controller.js";
import { getList } from "./complete-mode.js";
import { createTaskEmptyState } from "./delete-mode.js";

const saveCompletedTaskStatus = () => {
  const areCompletedTasksHidden =
    elements.showCompletedTasksBtn.dataset.isVisible === "true";
  localStorage.setItem(
    "completed-tasks-status",
    JSON.stringify({
      completedTasksVisibility: String(areCompletedTasksHidden),
    }),
  );
};

const showCompletedTasks = () => {
  const completedTasks = document.querySelectorAll(
    `[${ATTR.TASK_ITEM}][data-completed-task-visiblity="true"]`,
  );

  completedTasks.forEach((el) => (el.dataset.completedTaskVisiblity = "false"));

  elements.showCompletedTasksBtn.dataset.isVisible = "true";
  elements.showCompletedTasksBtn.setAttribute("data-active", "true");
  elements.showCompletedTasksBtn.setAttribute("aria-pressed", "true");
};

const hideCompletedTasks = () => {
  const completedTasks = document.querySelectorAll(
    `[${ATTR.TASK_ITEM}][data-completed-task-visiblity="false"]`,
  );

  completedTasks.forEach((el) => (el.dataset.completedTaskVisiblity = "true"));

  elements.showCompletedTasksBtn.dataset.isVisible = "false";
  elements.showCompletedTasksBtn.setAttribute("data-active", "false");
  elements.showCompletedTasksBtn.setAttribute("aria-pressed", "false");
};

const removeEmptyStateIfNoActiveTasks = (tasksContainer) => {
  const activeTasks = document.querySelectorAll(
    `[${ATTR.TASK_ITEM}][data-is-completed="false"]`,
  );

  const completedTasks = document.querySelectorAll(
    `[${ATTR.TASK_ITEM}][data-is-completed="true"]`,
  );

  if (activeTasks.length === 0 && completedTasks.length > 0) {
    tasksContainer.querySelector(`[${ATTR.EMPTY_STATE_TASK}]`)?.remove();
  }
};

const addEmptyStateIfNoActiveTasks = (tasksContainer) => {
  const listEmptyState = tasksContainer.querySelector(
    `[${ATTR.EMPTY_STATE_TASK}]`,
  );

  if (listEmptyState) return;

  const activeTasks = document.querySelectorAll(
    `[${ATTR.TASK_ITEM}][data-is-completed="false"]`,
  );

  if (activeTasks.length === 0) {
    const template = document.createElement("div");
    template.innerHTML = createTaskEmptyState();
    tasksContainer.prepend(template.firstElementChild);
  }
};

export const hideOrShowCompletedTasks = () => {
  const tasksContainer = getList();
  if (!tasksContainer) return;

  const areCompletedTasksHidden =
    elements.showCompletedTasksBtn.dataset.isVisible === "false";

  if (areCompletedTasksHidden) {
    showCompletedTasks();
    removeEmptyStateIfNoActiveTasks(tasksContainer);
  } else {
    hideCompletedTasks();
    addEmptyStateIfNoActiveTasks(tasksContainer);
  }

  saveCompletedTaskStatus();
};

export const loadSavedCompletedTasksStatus = () => {
  const tasksContainer = getList();
  if (!tasksContainer) return;

  const storedCompletionStatus = JSON.parse(
    localStorage.getItem("completed-tasks-status"),
  );

  if (!storedCompletionStatus) return;

  const WAS_TASKS_COMPLETED = "true";

  if (storedCompletionStatus.completedTasksVisibility === WAS_TASKS_COMPLETED) {
    showCompletedTasks();
    removeEmptyStateIfNoActiveTasks(tasksContainer);
  } else {
    hideCompletedTasks();
    addEmptyStateIfNoActiveTasks(tasksContainer);
  }
};
