import { elements, lists } from "../todos-controller/todos-controller.js";
import { countTasks } from "./count-tasks.js";
import { showUndopopup } from "./undo-completed-task.js";
import {
  disableOrEnableButtons,
  updateCounterAfterCompletingOrUncompletingATask,
} from "./select-tasks.js";
import {
  ACTIONS,
  ATTR,
  SEARCH_MODE,
  UNDO_STATES,
} from "../constants/todo-constants.js";
import { appStateUi } from "./todo-states/states.js";
import { getOriginalTaskElements } from "./subtask/toggle-subtask-visibility.js";
import {
  getRootParent,
  restoreTaskBranchAfterUncompletion,
} from "./utils/task-uncompletion-utils.js";
import {
  storeUndoInfo,
  updateSingleTaskCompletionUndoMessage,
} from "./utils/task-undo-utils.js";
import { handleEmptyTaskStateUi } from "./delete-mode.js";
import { searchTasks } from "./search-tasks.js";

const countNewlyUncompletedTasks = (rootTask) => {
  const previousStates = appStateUi.undoOperation.previousCompletionStates;

  const currentTasks = [
    rootTask,
    ...lists.default.getAllDescendants(rootTask.id),
  ];

  const currentTasksMap = new Map(currentTasks.map((task) => [task.id, task]));

  let count = 0;

  previousStates.forEach((wasCompleted, taskId) => {
    const currentTask = currentTasksMap.get(taskId);

    if (wasCompleted === true && currentTask?.isCompleted === false) {
      count++;
    }
  });

  return count;
};

export const uncompleteSingleTask = (taskid) => {
  if (!taskid) return;
  let activeTaskObject = null;

  appStateUi.undoOperation.detachedElements = getOriginalTaskElements();

  const taskItem = document.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskid}"]`,
  );

  if (!taskItem) return;

  const parentEl = taskItem.closest(
    `[${ATTR.DEFAULT_LIST}], [${ATTR.SECTION_ITEM}]`,
  );

  if (!parentEl) return;

  const currentParent = parentEl;

  const sectionId = currentParent.hasAttribute(ATTR.SECTION_ITEM)
    ? currentParent?.dataset.id
    : null;

  const ancestors = lists.default.getAllDescendants(
    getRootParent(taskid, sectionId)?.id,
  );

  const rootParentTask = getRootParent(taskid, sectionId);

  const allTasks = [rootParentTask, ...ancestors];

  appStateUi.undoOperation.ancestors = structuredClone(allTasks);

  appStateUi.undoOperation.previousCompletionStates = new Map();

  appStateUi.undoOperation.ancestors.forEach((subtask) => {
    appStateUi.undoOperation.previousCompletionStates.set(
      subtask?.id,
      subtask?.isCompleted,
    );
  });

  if (currentParent.hasAttribute(ATTR.SECTION_ITEM)) {
    const sectionId = currentParent.dataset.id;
    if (sectionId) {
      activeTaskObject = lists.default.moveTaskFromCompletedToActive(
        taskid,
        sectionId,
      );
    }

    const sectionList = currentParent.querySelector(`[${ATTR.SECTION_LIST}]`);
    storeUndoInfo(taskid, sectionList);

    if (sectionList)
      restoreTaskBranchAfterUncompletion(
        activeTaskObject,
        sectionList,
        sectionId,
      );

    if (appStateUi.searchMode === SEARCH_MODE) {
      const searchSectionList = elements.searchSectionList.querySelector(
        `[${ATTR.SECTION_LIST}][data-id="${sectionId}"]`,
      );

      if (searchSectionList) {
        restoreTaskBranchAfterUncompletion(
          activeTaskObject,
          searchSectionList,
          sectionId,
        );
      }
    }
  } else {
    activeTaskObject = lists.default.moveTaskFromCompletedToActive(taskid);
    storeUndoInfo(taskid, currentParent);

    if (currentParent) {
      restoreTaskBranchAfterUncompletion(activeTaskObject, currentParent);
    }

    if (appStateUi.searchMode === SEARCH_MODE) {
      searchTasks();
    }
  }

  appStateUi.undoOperation.originalTaskObject = activeTaskObject;

  const numberOfUncompletedTasks = countNewlyUncompletedTasks(rootParentTask);

  countTasks();
  updateSingleTaskCompletionUndoMessage(
    "uncompleted",
    numberOfUncompletedTasks,
  );
  appStateUi.undoOperation.undoType = UNDO_STATES.UNDO_UNCOMPLETED;
  showUndopopup();
  updateCounterAfterCompletingOrUncompletingATask();
  /* disable or enable delete, complete, duplicate operation on tasks when in tasks selection */
  disableOrEnableButtons();
  handleEmptyTaskStateUi();
};

export const moveTaskFromCompletedToActive = (event) => {
  const clickedCheckbox = event.target.closest(`[${ACTIONS.UNCOMPLETE_TASK}]`);
  if (!clickedCheckbox) return;
  let taskid = clickedCheckbox.dataset.id;

  if (!taskid) return;

  uncompleteSingleTask(taskid);
};
