import {
  ACTIONS,
  ACTIVE,
  ATTR_STATES,
  CHECK_STATES,
  CLOSED,
  INACTIVE,
  OPEN,
} from "../constants/todo-constants.js";
import { elements, lists } from "../todos-controller/todos-controller.js";

const buildHTMLTemplate = (action, task) => {
  const time =
    task.editedAt ?? task.deletedAt ?? task.completedAt ?? task.createdAt;
  const description = task.description || "no description";
  const showStatus = action !== "added" && action !== "completed";
  const originalText = task.originalTaskText || "";
  const originalDescription = task.originalTaskDescription || "";

  const taskItem = document.createElement("li");
  taskItem.className = "task-history";
  taskItem.dataset.action = action;

  // Headline
  const headline = document.createElement("p");
  headline.className = "task-history__headline";

  const actionElement = document.createElement("span");
  actionElement.className = "task-history__action";
  actionElement.textContent = `${action}:`;

  const taskText = document.createElement("span");
  taskText.className = "task-history__text";
  taskText.textContent = `"${task.text}"`;

  headline.append(actionElement, taskText);

  // Original task text
  if (originalText) {
    const originalTask = document.createElement("p");
    originalTask.className = "task-history__original";
    originalTask.textContent = `original task: "${originalText}"`;

    taskItem.append(originalTask);
  }

  // Description
  const taskDescription = document.createElement("p");
  taskDescription.className = "task-history__description";
  taskDescription.textContent = `Description: ${description}`;

  // Original description
  if (originalDescription) {
    const originalTaskDescription = document.createElement("p");
    originalTaskDescription.className = "task-history__original";
    originalTaskDescription.textContent = `original description "${originalDescription}"`;

    taskItem.append(originalTaskDescription);
  }

  // Completion status
  if (showStatus) {
    const status = document.createElement("p");
    status.className = "task-history__status";
    status.textContent = `completion status: ${
      task.isCompleted ? "completed" : "not completed"
    }`;

    taskItem.append(status);
  }

  // Time
  const taskTime = document.createElement("p");
  taskTime.className = "task-history__time";
  taskTime.textContent = `${action} at: ${formatDateTime(time)}`;

  taskItem.prepend(headline);
  taskItem.append(taskDescription, taskTime);

  return taskItem;
};

const closeOpenOverlays = () => {
  const menu = document.querySelector(
    `[${CHECK_STATES.TOOLBAR_MENU}='${OPEN.TASK_MENU}']`,
  );
  if (menu) menu.dataset[ATTR_STATES.TASK_MENU] = CLOSED.TASK_MENU;

  const toolbar = document.querySelector(
    `[${CHECK_STATES.TASK_TOOLBAR}='${OPEN.TASK_TOOLBAR}']`,
  );
  const overlay = document.querySelector(
    `[${CHECK_STATES.TOOLBAR_OVERLAY_STATE}='${ACTIVE.TOOLBAR_OVERLAY}']`,
  );

  if (toolbar) toolbar.dataset[ATTR_STATES.TASK_TOOLBAR] = CLOSED.TASK_TOOLBAR;
  if (overlay)
    overlay.dataset[ATTR_STATES.TOOLBAR_OVERLAY] = INACTIVE.TOOLBAR_OVERLAY;
};

const toggleActivityLogDropMenu = (e) => {
  const activityLogDropMenu = elements.historyDropList;
  if (e.target.closest(`[${ACTIONS.ACTIVITY_LOG}]`)) {
    closeOpenOverlays();
    activityLogDropMenu.dataset[ATTR_STATES.HISTROY_DROP_LIST] =
      OPEN.HISTROY_DROP_LIST;
  } else if (
    activityLogDropMenu.dataset[ATTR_STATES.HISTROY_DROP_LIST] ===
    OPEN.HISTROY_DROP_LIST
  ) {
    activityLogDropMenu.dataset[ATTR_STATES.HISTROY_DROP_LIST] =
      CLOSED.HISTROY_DROP_LIST;
  }
};

const TIME_FIELD = {
  added: "createdAt",
  completed: "completedAt",
  deleted: "deletedAt",
  edited: "editedAt",
};

const prepareRenderingTaskHistory = (info) => {
  const taskList = lists.default.taskHistory[info.listKey];
  if (taskList.length === 0 && elements.historyContainer) {
    const emptyState = document.createElement("li");
    emptyState.className = "task-history-empty";
    emptyState.textContent = info.message;

    elements.historyContainer.replaceChildren(emptyState);
    showHistorySection();
    return;
  }

  elements.historyContainer.textContent = "";

  for (const task of taskList) {
    const time = task[TIME_FIELD[info.action]];
    const taskItem = buildHTMLTemplate(info.action, task, time);
    elements.historyContainer.prepend(taskItem);
  }
  showHistorySection();
};

const formatDateTime = (timestamp) =>
  new Date(timestamp).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

const showHistorySection = () => {
  if (elements.historySection) {
    elements.historySection.dataset[ATTR_STATES.HISTORY_SECTION] =
      OPEN.HISTORY_SECTION;
  }
};

const renderDeletedTaskHistory = (e) => {
  if (!e.target.closest(`[${ACTIONS.DELETED_TASK_HISTORY}]`)) return;
  prepareRenderingTaskHistory({
    listKey: "deletedTasks",
    message: "No deleted tasks yet",
    action: "deleted",
  });
};

const renderEditedTaskHistory = (e) => {
  if (!e.target.closest(`[${ACTIONS.EDITED_TASK_HISTORY}]`)) return;
  prepareRenderingTaskHistory({
    listKey: "editedTasks",
    message: "No edited tasks yet",
    action: "edited",
  });
};

const renderCompletedTaskHistory = (e) => {
  if (!e.target.closest(`[${ACTIONS.COMPLETED_TASK_HISTORY}]`)) return;
  prepareRenderingTaskHistory({
    listKey: "completedTasks",
    message: "No completed tasks yet",
    action: "completed",
  });
};

const renderAddedTaskHistory = (e) => {
  if (!e.target.closest(`[${ACTIONS.ADDED_TASK_HISTORY}]`)) return;
  prepareRenderingTaskHistory({
    listKey: "addedTasks",
    message: "No added tasks yet",
    action: "added",
  });
};

const exitTaskHistory = (e) => {
  if (!e.target.closest(`[${ACTIONS.TO_MAIN_PAGE}]`)) return;
  elements.historySection.dataset[ATTR_STATES.HISTORY_SECTION] =
    CLOSED.HISTORY_SECTION;
};

const renderTaskHistory = (e) => {
  renderAddedTaskHistory(e);
  renderDeletedTaskHistory(e);
  renderEditedTaskHistory(e);
  renderCompletedTaskHistory(e);
};

export { toggleActivityLogDropMenu, renderTaskHistory, exitTaskHistory };
