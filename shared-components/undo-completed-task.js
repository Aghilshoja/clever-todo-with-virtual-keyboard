import { elements, lists } from "../todos-controller/todos-controller.js";
import { countTasks } from "./count-tasks.js";
import { undoUncompletedTask } from "./undo-uncompleted-task.js";
import { disableOrEnableButtons } from "./select-tasks.js";
import {
  ATTR,
  UNDO_STATES,
  ATTR_STATES,
  ACTIVE,
  INACTIVE,
  SEARCH_MODE,
} from "../constants/todo-constants.js";
import { appStateUi } from "./todo-states/states.js";
import { getList } from "./complete-mode.js";
import { renderTask } from "./render-tasks.js";
import { updateDOM } from "./utils/task-dom-utils.js";

export const removeTaskEmptyState = () => {
  const tasksContainer = getList();

  if (!tasksContainer) return;

  const emptyStateEl = tasksContainer.querySelector(
    `[${ATTR.EMPTY_STATE_TASK}]`,
  );

  if (emptyStateEl) emptyStateEl.remove();
};

let undoPopupTimer = null;

export const showUndopopup = () => {
  const noUndoAvailable =
    appStateUi.undoOperation.undoType === UNDO_STATES.NO_UNDO;

  elements.undoCompletedTask.hidden = noUndoAvailable;
  const undoCompletion = elements.undoCompletion;

  // 1. Clear any existing timer
  if (undoPopupTimer) clearTimeout(undoPopupTimer);

  const isUndoPopupOpen =
    undoCompletion.dataset[ATTR_STATES.UNDO_CON] === ACTIVE.UNDO_CON;

  if (isUndoPopupOpen)
    undoCompletion.dataset[ATTR_STATES.UNDO_CON] = INACTIVE.UNDO_CON;

  setTimeout(() => {
    undoCompletion.dataset[ATTR_STATES.UNDO_CON] = ACTIVE.UNDO_CON;
  }, 2);

  undoPopupTimer = setTimeout(() => {
    undoCompletion.dataset[ATTR_STATES.UNDO_CON] = INACTIVE.UNDO_CON;
    appStateUi.undoOperation.undoType = UNDO_STATES.NO_UNDO;
    // Reset the timer variable once it's done
    undoPopupTimer = null;
  }, 4000);
};

export const removeTaskItemForUndo = () => {
  const taskId = appStateUi.undoOperation.originalTaskObject.id;
  const taskItem = document.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskId}"]`,
  );
  if (taskItem) taskItem.remove();
};

export const hideUndoPopup = () => {
  const undoCompletionPopup = elements.undoCompletion;

  undoCompletionPopup.dataset[ATTR_STATES.UNDO_CON] = INACTIVE.UNDO_CON;
};

const restoreTaskToSearchResults = (taskId, taskObject, fragment, anchor) => {
  if (appStateUi.searchMode !== SEARCH_MODE) return;

  const taskParent =
    taskObject.source.type === "section"
      ? elements.searchSectionList.querySelector(
          `[${ATTR.SECTION_LIST}][data-id="${taskObject.source.sectionId}"]`,
        )
      : elements.searchDefaultList;

  const taskEl = taskParent.querySelector(`
    [${ATTR.TASK_ITEM}][data-id="${taskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`);

  if (!taskEl) {
    if (anchor === "previous") return taskParent.prepend(fragment);
    else return taskParent.prepend(fragment);
  }

  if (anchor === "previous") taskEl.after(fragment);
  else taskEl.before(fragment);
};

const restoreMainTaskToDOM = (taskObject, currentList, previousStateInfo) => {
  const OPERATION_TYPE = "undo-completion";
  const fragment = updateDOM(taskObject, OPERATION_TYPE);
  if (!fragment) return;

  const taskId = previousStateInfo.previousElId || previousStateInfo.nextElId;

  let taskEl = currentList.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

  if (!taskEl) {
    currentList.prepend(fragment.cloneNode(true));
    if (appStateUi.searchMode === SEARCH_MODE) {
      if (taskObject.source.type === "section") {
        const sectionList = elements.searchSectionList.querySelector(
          `[${ATTR.SECTION_LIST}][data-id="${taskObject.source.sectionId}"]`,
        );

        if (sectionList) sectionList.prepend(fragment);
      } else elements.searchDefaultList.prepend(fragment);
    }
    return;
  }

  if (previousStateInfo.previousElId) {
    taskEl.after(fragment.cloneNode(true));
    restoreTaskToSearchResults(taskId, taskObject, fragment, "previous");
  } else if (previousStateInfo.nextElId) {
    taskEl.before(fragment.cloneNode(true));
    restoreTaskToSearchResults(taskId, taskObject, fragment);
  }
};

const buildToolbarActiveTask = (task) => {
  const template = document.createElement("ul");
  template.innerHTML = renderTask(task);
  const taskItem = template.firstElementChild;

  return taskItem;
};

const updateToolbarSubtasksOrder = (
  toolbarContainer,
  previousStateInfo,
  originalTaskObject,
) => {
  toolbarContainer
    .querySelector(`[${ATTR.TASK_ITEM}][data-id="${originalTaskObject.id}"]`)
    ?.remove();

  const fragment = buildToolbarActiveTask(originalTaskObject);

  const taskId = previousStateInfo.previousElId || previousStateInfo.nextElId;

  const toolbarTaskEl = toolbarContainer.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskId}"]`,
  );

  if (!toolbarTaskEl) {
    toolbarContainer.prepend(fragment);
    return;
  }

  if (previousStateInfo.previousElId) toolbarTaskEl.after(fragment);
  else if (previousStateInfo.nextElId) toolbarTaskEl.before(fragment);
};

const getSearchModeToolbar = (originalTaskObject) => {
  if (originalTaskObject.source.type === "section") {
    return elements.searchSectionList.querySelector(
      `[${ATTR.SECTION_LIST}][data-id="${originalTaskObject.source.sectionId}"]`,
    );
  }

  return elements.searchDefaultList;
};

export const undoCompletedTask = () => {
  const originalTaskObject = appStateUi.undoOperation.originalTaskObject;

  disableOrEnableButtons();
  removeTaskItemForUndo();

  lists.default.undoCompletedTask(
    originalTaskObject,
    appStateUi.undoOperation.previousCompletionStates,
  );

  const { currentlist, toolbarSubtaskContainer } =
    appStateUi.undoOperation.currentList;

  if (currentlist) {
    const previousStateInfo = appStateUi.undoOperation.taskIDs;
    restoreMainTaskToDOM(originalTaskObject, currentlist, previousStateInfo);

    if (toolbarSubtaskContainer) {
      const containerOfSubtasksInToolbar = toolbarSubtaskContainer;
      updateToolbarSubtasksOrder(
        containerOfSubtasksInToolbar,
        previousStateInfo,
        originalTaskObject,
      );

      if (appStateUi.searchMode === SEARCH_MODE) {
        const searchModeToolbar = getSearchModeToolbar(originalTaskObject);

        if (searchModeToolbar) {
          const subtaskContainer = searchModeToolbar.querySelector(
            `[${ATTR.SUBTASKS_CONTAINER}][data-id="${originalTaskObject.parentTaskId}"]`,
          );

          if (subtaskContainer) {
            updateToolbarSubtasksOrder(
              subtaskContainer,
              previousStateInfo,
              originalTaskObject,
            );
          }
        }
      }
    }
  }

  countTasks();
  hideUndoPopup();
  removeTaskEmptyState();
};

export const handleUndoCompletingAndUncompleting = () => {
  const undoType = appStateUi.undoOperation.undoType;
  if (undoType === UNDO_STATES.UNDO_COMPLETED) undoCompletedTask();
  else if (undoType === UNDO_STATES.UNDO_UNCOMPLETED) undoUncompletedTask();
};
