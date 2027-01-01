import { ATTR, SEARCH_MODE } from "../constants/todo-constants.js";
import { lists } from "../todos-controller/todos-controller.js";
import { countTasks } from "./count-tasks.js";
import { searchTasks } from "./search-tasks.js";
import { appStateUi } from "./todo-states/states.js";
import {
  hideUndoPopup,
  removeTaskEmptyState,
  removeTaskItemForUndo,
} from "./undo-completed-task.js";
import {
  areAllTasksCompleted,
  getRootParent,
} from "./utils/task-uncompletion-utils.js";

const buildDOM = (currentList, task) => {
  currentList.replaceChildren(...appStateUi.undoOperation.detachedElements);

  const undoneTaskEl = currentList.querySelector(`
    [${ATTR.TASK_ITEM}][data-id="${task.id}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`);

  if (undoneTaskEl) {
    const checkbox = undoneTaskEl.querySelector(`[data-checkbox]`);
    if (checkbox) checkbox.checked = true;
  }
};

const createUndoneTasks = (currentList, taskObject) => {
  let sectionId = currentList.hasAttribute(ATTR.SECTION_LIST)
    ? currentList.dataset.id
    : null;

  const rootParent = getRootParent(taskObject.id, sectionId);

  const ancestors = appStateUi.undoOperation.ancestors;
  const isRootParent = rootParent?.id === taskObject?.id;

  if (areAllTasksCompleted(ancestors) && isRootParent) {
    buildDOM(currentList, taskObject);
    // The clicked task is a descendant, but the entire task branch was completed
    // before uncompletion. Restore the root's completed state as well.
  } else if (areAllTasksCompleted(ancestors)) {
    if (rootParent) rootParent.isCompleted = true;
    buildDOM(currentList, taskObject);
    // The task branch was already partially completed, and its root was not
    // completed. Restore the previous DOM state without completing the root.
  } else if (!rootParent?.isCompleted) {
    buildDOM(currentList, taskObject);
  }
};

export const undoUncompletedTask = () => {
  const originalTaskObject = appStateUi.undoOperation.originalTaskObject;

  removeTaskItemForUndo();

  const { currentlist } = appStateUi.undoOperation.currentList;

  if (currentlist) {
    lists.default.undoUncompletedTask(
      originalTaskObject,
      appStateUi.undoOperation.previousCompletionStates,
      appStateUi.undoOperation.ancestors,
    );
    createUndoneTasks(currentlist, originalTaskObject);

    if (appStateUi.searchMode === SEARCH_MODE) {
      searchTasks();
    }
  }

  hideUndoPopup();
  countTasks(); // update badge of active tasks
  removeTaskEmptyState();
};
