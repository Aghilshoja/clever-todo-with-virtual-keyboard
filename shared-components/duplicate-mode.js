import { elements, lists } from "../todos-controller/todos-controller.js";
import { countTasks } from "./count-tasks.js";
import {
  ACTIONS,
  ACTIVE,
  ATTR,
  ATTR_STATES,
  CHECK_STATES,
  CLOSED,
  INACTIVE,
  OPEN,
  SEARCH_MODE,
} from "../constants/todo-constants.js";
import { renderTask } from "./render-tasks.js";
import { updateDOM } from "./utils/task-dom-utils.js";
import { appStateUi } from "./todo-states/states.js";

const closeOpentoolbars = () => {
  const activeToolbars = document.querySelectorAll(
    `[${CHECK_STATES.TASK_TOOLBAR}='${OPEN.TASK_TOOLBAR}']`,
  );

  const activeManus = document.querySelectorAll(
    `[${CHECK_STATES.TOOLBAR_MENU}='${OPEN.TASK_MENU}']`,
  );

  const toolbarClosure = document.querySelectorAll(
    `[${CHECK_STATES.TOOLBAR_OVERLAY_STATE}='${ACTIVE.TOOLBAR_OVERLAY}']`,
  );

  if (activeToolbars)
    activeToolbars.forEach(
      (toolbar) =>
        (toolbar.dataset[ATTR_STATES.TASK_TOOLBAR] = CLOSED.TASK_TOOLBAR),
    );

  if (activeManus)
    activeManus.forEach(
      (menu) => (menu.dataset[ATTR_STATES.TASK_MENU] = CLOSED.TASK_MENU),
    );

  if (toolbarClosure)
    toolbarClosure.forEach(
      (el) =>
        (el.dataset[ATTR_STATES.TOOLBAR_OVERLAY] = INACTIVE.TOOLBAR_OVERLAY),
    );
};

const getLastDescendantElement = (targetContainer, taskId) => {
  const descendants = lists.default.getAllDescendants(taskId);

  const descendantIds = new Set(descendants.map((task) => task.id));

  const descendantElements = [
    ...targetContainer.querySelectorAll(
      `[${ATTR.TASK_ITEM}]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
    ),
  ].filter((el) => descendantIds.has(el.dataset.id));

  return descendantElements.at(-1);
};

const createDuplicatedEl = (taskInfo) => {
  const template = document.createElement("ul");
  template.innerHTML = renderTask(taskInfo.duplicatedTask, "search");

  return template.firstElementChild;
};

const getBothRepresentations = (taskItem) =>
  document.querySelectorAll(
    `[${ATTR.TASK_ITEM}][data-id="${taskItem.dataset.id}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

const duplicateAllRepresentationsWhenInSEarchMode = (taskItem, taskInfo) => {
  const tasksToDuplicated = getBothRepresentations(taskItem);

  tasksToDuplicated.forEach((taskItem) =>
    taskItem.after(createDuplicatedEl(taskInfo)),
  );
};

export const performTheTaskDuplication = (taskItem, taskId) => {
  const sectionItem =
    appStateUi.searchMode === SEARCH_MODE
      ? elements.searchSectionList.querySelector(`[${ATTR.SECTION_LIST}]`)
      : taskItem.closest(`[${ATTR.SECTION_ITEM}]`);

  let taskInfo = null;

  if (sectionItem) {
    const sectionId = sectionItem.dataset.id;
    taskInfo = lists.default.duplicateTask(taskId, sectionId);
  } else {
    taskInfo = lists.default.duplicateTask(taskId);
  }

  taskInfo.idMapping.forEach((newId, originalId) => {
    const originalEl = document.querySelector(
      `[${ATTR.TASK_ITEM}][data-id="${originalId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
    );

    if (originalEl) {
      originalEl.dataset.duplicatedId = newId;
    }
  });

  const targetContainer = event.currentTarget;

  const lastDescendantEl = getLastDescendantElement(
    targetContainer,
    taskItem.dataset.id,
  );

  if (!taskInfo.duplicatedTask.parentTaskId) {
    const descendants = lists.default.getAllDescendants(taskItem.dataset.id);

    if (descendants.length === 0) {
      if (appStateUi.searchMode === SEARCH_MODE) {
        duplicateAllRepresentationsWhenInSEarchMode(taskItem, taskInfo);
      } else taskItem.after(createDuplicatedEl(taskInfo));
    } else {
      if (lastDescendantEl) {
        if (appStateUi.searchMode === SEARCH_MODE) {
          const bothLastDescendantEls =
            getBothRepresentations(lastDescendantEl);
          bothLastDescendantEls.forEach((taskItem) => {
            taskItem.after(
              updateDOM(taskInfo.duplicatedTask, "search", null, "duplication"),
            );
          });
        } else {
          lastDescendantEl.after(
            updateDOM(taskInfo.duplicatedTask, "duplication"),
          );
        }
      }
    }
  } else {
    if (lastDescendantEl) {
      if (appStateUi.searchMode === SEARCH_MODE) {
        const bothLastDescendantEls = getBothRepresentations(lastDescendantEl);
        bothLastDescendantEls.forEach((taskItem) => {
          taskItem.after(
            updateDOM(taskInfo.duplicatedTask, "search", null, "duplication"),
          );
        });
      } else {
        lastDescendantEl.after(
          updateDOM(taskInfo.duplicatedTask, "duplication"),
        );
      }
    } else {
      if (appStateUi.searchMode === SEARCH_MODE) {
        const bothRepresentations = getBothRepresentations(taskItem);
        bothRepresentations.forEach((taskItem) => {
          taskItem.after(
            updateDOM(taskInfo.duplicatedTask, "search", null, "duplication"),
          );
        });
      } else {
        taskItem.after(updateDOM(taskInfo.duplicatedTask, "duplication"));
      }
    }
  }

  document.querySelectorAll("[data-duplicated-id]").forEach((el) => {
    delete el.dataset.duplicatedId;
  });

  closeOpentoolbars();
  countTasks();
};

export const duplicateTask = (event) => {
  if (event.target.closest(`[${ACTIONS.DUPLICATE}]`)) {
    const taskItem = event.target.closest(`[${ATTR.TASK_ITEM}]`);
    if (!taskItem) return;
    const taskId = event.target.dataset.id;

    performTheTaskDuplication(taskItem, taskId);
  }
};
