import {
  ACTIONS,
  ACTIVE,
  ATTR,
  ATTR_STATES,
  DELETION_MODES,
  INACTIVE,
  SEARCH_MODE,
} from "../../constants/todo-constants.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { handleEmptyTaskStateUi } from "../delete-mode.js";
import { appStateUi } from "../todo-states/states.js";

const deleteSection = (e) => {
  const isSectionDeletion = appStateUi.deletionMode === DELETION_MODES.SECTION;
  if (e.target.closest(`[${ACTIONS.CONFIRM_DELETION}]`) && isSectionDeletion) {
    const sectionList = document.querySelector(
      `[${ATTR.SECTION_LIST}][data-id="${appStateUi.sectionId}"]`,
    );

    const allSubTasks = sectionList.querySelectorAll(
      `[${ATTR.TASK_ITEM}][data-parent-task-id]`,
    );

    const subTaskIds = Array.from(allSubTasks).map(
      (subtask) => subtask.dataset.id,
    );

    allSubTasks.forEach((subTaskEl) => subTaskEl.remove());
    lists.default.deleteSection(appStateUi.sectionId, subTaskIds);

    const sectionEl = document.querySelector(
      `[${ATTR.SECTION_ITEM}][data-id="${appStateUi.sectionId}"`,
    );

    if (sectionEl) sectionEl.remove();

    if (appStateUi.searchMode === SEARCH_MODE) {
      document
        .querySelector(
          `[${ATTR.SECTION_ITEM}][data-id="${appStateUi.sectionId}"`,
        )
        ?.remove();

      const sectionEls = elements.searchSectionList.querySelectorAll(
        `[${ATTR.SECTION_ITEM}][data-id="${appStateUi.sectionId}"`,
      );

      if (sectionEls.length === 0) {
        elements.sectionEmptyEl.textContent =
          "Start typing to search sections.";
        elements.sectionEmptyEl.hidden = false;
      }
    }

    elements.warningPopup.dataset[ATTR_STATES.POPUP_STATE] = INACTIVE.POPUP;
    appStateUi.deletionMode = DELETION_MODES.NONE;

    handleEmptyTaskStateUi();
  }
};

const warnSectionDeletion = (e) => {
  if (!e.target.closest(`[${ACTIONS.DELETE_SECTION}]`)) return;
  const sectionId = e.target.dataset.id;
  if (!sectionId) return;

  appStateUi.sectionId = sectionId;

  const sectionNameEl = document.querySelector(
    `[${ACTIONS.EDIT_SECTION_NAME}][data-id="${sectionId}"]`,
  );

  if (!sectionNameEl) return;

  appStateUi.deletionMode = DELETION_MODES.SECTION;

  elements.warningPopup.dataset[ATTR_STATES.POPUP_STATE] = ACTIVE.POPUP;

  elements.warningMessage.textContent = `This will permanently delete "${sectionNameEl.textContent}" with its tasks and can't be undone`;
  elements.deleteHeading.textContent = "Delete section?";
};

export { warnSectionDeletion, deleteSection };
