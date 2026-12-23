import { ATTR, EDIT_MODES, SEARCH_MODE } from "../constants/todo-constants.js";
import { elements, lists } from "../todos-controller/todos-controller.js";
import {
  exitDateMode,
  exitEditingDate,
} from "./costume-calendar/exit-date-picker.js";
import { quickDateLabels } from "./costume-calendar/quick-date-options.js";
import { virtualKeyboard } from "../keyboard-controler/keyboard-controler.js";

import { saveMultipleTasksDueDate } from "./set-due-date-on-multiple-tasks.js";
import { appStateUi } from "./todo-states/states.js";
import {
  getTaskItem,
  updateDueDate,
} from "./costume-calendar/update-task-due-date-view.js";
import { loadKeyBoardPosition } from "../keyboard-view/reposition-keyboard.js";
import { getList } from "./complete-mode.js";

const updateTaskDueDateInSearchMode = (taskObject, taskId) => {
  const isSection = taskObject.source.type === "section";
  if (isSection) {
    const sectionList = elements.sectionListContainer.querySelector(
      `[${ATTR.SECTION_LIST}][data-id="${appStateUi.sectionId}"]`,
    );

    if (sectionList) {
      [sectionList, elements.searchSectionList].forEach((list) => {
        const taskItems = list.querySelectorAll(
          `[${ATTR.TASK_ITEM}][data-id="${taskId}"]`,
        );

        taskItems.forEach((taskItem) => {
          updateDueDate(taskItem, taskObject);
        });
      });
    }
  } else {
    [getList(), elements.searchDefaultList].forEach((list) => {
      const taskItems = list.querySelectorAll(
        `[${ATTR.TASK_ITEM}][data-id="${taskId}"]`,
      );

      taskItems.forEach((taskItem) => {
        updateDueDate(taskItem, taskObject);
      });
    });
  }
};

const saveSingleTaskDate = () => {
  const { taskItem, taskId } = getTaskItem();

  lists.default.setDueDate(
    taskId,
    appStateUi.draftedDate,
    appStateUi.hasTime,
    appStateUi.sectionId,
  );

  const taskObject = lists.default.getTask(taskId, appStateUi.sectionId);
  if (appStateUi.searchMode === SEARCH_MODE) {
    updateTaskDueDateInSearchMode(taskObject, taskId);
  } else updateDueDate(taskItem);

  quickDateLabels.updateLabels();

  exitEditingDate();
  exitDateMode();
  virtualKeyboard.updateAutoCaps();
  appStateUi.activeTaskId = null;
};

const saveTaskDueDate = () => {
  const singleDateMode = appStateUi.activeMode === EDIT_MODES.DATE_MODE;

  const multipleDateMode =
    appStateUi.activeMode === EDIT_MODES.EDIT_MULTIPLE_TASK;

  const editingTaskDate = appStateUi.activeMode === EDIT_MODES.EDIT_TASK_DATE;

  if (singleDateMode || editingTaskDate) {
    saveSingleTaskDate();
  }
  if (multipleDateMode) {
    saveMultipleTasksDueDate();
  }

  loadKeyBoardPosition();
};

export { saveTaskDueDate };
