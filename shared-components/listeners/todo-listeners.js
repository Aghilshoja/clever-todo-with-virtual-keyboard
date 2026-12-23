import { elements } from "../../todos-controller/todos-controller.js";
import { openKeyboardToAddATask } from "../add-task-relative-to-selected-task.js";
import { addTask } from "../add-task.js";
import {
  abortVoiceRecording,
  addTaskByVioce,
  stopVoiceRecording,
} from "../add-task-by-voice.js";
import { closeToolbar } from "../closeToolbarOnPageClick.js";
import { completeTask } from "../complete-mode.js";
import { showCostumeCalendar } from "../costume-calendar/calendar-controller.js";
import {
  closeWarningDeletionPopup,
  deleteTask,
  warnDeletion,
} from "../delete-mode.js";
import {
  deleteSeveralTasks,
  showSeveralTasksWarning,
} from "../delete-several-tasks.js";
import { editDescriptionAndTask } from "../dom-operations/operation-on-dom-on-switch-between-edit-and-description-modes.js";
import {
  draggedEndTask,
  draggedEnter,
  draggedLeave,
  dragOver,
  dragStart,
  dropTarget,
} from "../drag-and-drop.js";
import { duplicateTask } from "../duplicate-mode.js";
import { duplicateSeveralTasks } from "../duplicate-several-tasks.js";
import {
  exitTaskHistory,
  renderTaskHistory,
  toggleActivityLogDropMenu,
} from "../handle-activity-log.js";
import {
  exitEditMode,
  implementEditAndDescriptionMode,
  saveEditedTask,
} from "../handle-edit-and-description-modes.js";
import { handleMultipleTasksUndo } from "../handle-several-completed-and-uncompleted-tasks-undo.js";
import { moveTaskFromCompletedToActive } from "../move-task-rrom-completed-to-active.js";
import { revealManu, revealToolbar } from "../reveal-toolbar.js";
import {
  handleExitSelectionClick,
  selectTasks,
  toggleBatchOptions,
  toggleOptionsOfSelectedTasks,
  toggleSelectionBarMenu,
  triggerTaskSelectionUi,
} from "../select-tasks.js";
import { showCalendar } from "../set-due-date-on-multiple-tasks.js";
import { handleUndoCompletingAndUncompleting } from "../undo-completed-task.js";
import { hideOrShowCompletedTasks } from "../show-or-hide-completed-tasks.js";
import {
  cancelAddingSection,
  saveSection,
  showSectionUi,
} from "../sections/section-form.js";
import {
  moveFocusOnDescription,
  moveFocusOnSectionName,
} from "../sections/section-form-focus.js";
import {
  toggleSectionListVisibility,
  toggleSectionMenuVisibility,
} from "../sections/section-toggles.js";
import { revealKeyboard } from "../sections/add-task-to-section.js";
import {
  deleteSection,
  warnSectionDeletion,
} from "../sections/delete-section.js";
import { editSection } from "../sections/edit-section.js";
import { duplicateSection } from "../sections/duplicate-section.js";
import { enterSubTaskModeUi } from "../subtask/enter-subtask-mode.js";
import { toggleSubTasksVisibility } from "../subtask/toggle-subtask-visibility.js";
import { handleSeveralTasksCompletion } from "../handle-several-tasks-completion.js";
import { handleSeveralTasksUncompletion } from "../handle-several-tasks-uncompletion.js";
import {
  deactivateTerminal,
  toggleTerminalActivation,
} from "../task-manager-terminal/toggle-terminal-activation.js";
import {
  createResizeHandles,
  handleTerminalResizeEnd,
  handleTerminalResizeMove,
  handleTerminalResizeStart,
} from "../task-manager-terminal/resize-terminal.js";
import {
  handleTerminalDragEnd,
  handleTerminalDragStart,
  handleTerminalMove,
} from "../task-manager-terminal/reposition-terminal.js";
import {
  enlargeTerminalContent,
  handleTerminaContantSizeByShortcuts,
  shrinkTerminalcontent,
} from "../task-manager-terminal/terminal-content-size.js";
import { openSettingsPage } from "../../app-settings/open-settings.js";
import { closeSettingsPage } from "../../app-settings/close-settings.js";
import {
  resetTerminalPosition,
  resetTerminalSize,
} from "../../app-settings/reset-settings-to-default.js";
import { exitSearchMode, showSearchTasksUi } from "../search-tasks.js";

export const registerTodoListeners = () => {
  elements.warningPopup.addEventListener("click", deleteTask);
  elements.warningPopup.addEventListener("click", deleteSection);
  elements.undoCompletedTask.addEventListener(
    "click",
    handleUndoCompletingAndUncompleting,
  );
  elements.undoCompletedTask.addEventListener("click", handleMultipleTasksUndo);

  document.addEventListener("click", toggleBatchOptions);
  document.addEventListener("click", toggleActivityLogDropMenu);
  elements.historyDropList.addEventListener("click", renderTaskHistory);
  document.addEventListener("click", toggleSelectionBarMenu);
  document.addEventListener("click", exitTaskHistory);
  elements.dropDownList.addEventListener("click", triggerTaskSelectionUi);
  document.addEventListener("click", toggleOptionsOfSelectedTasks);
  elements.selectionBar.addEventListener("click", handleExitSelectionClick);
  elements.batchDeleteTasks.addEventListener("click", showSeveralTasksWarning);
  elements.batchDuplicateTasks.addEventListener("click", duplicateSeveralTasks);
  elements.batchCompletedTasks.addEventListener("click", (e) => {
    handleSeveralTasksCompletion(e);
    handleSeveralTasksUncompletion(e);
  });
  elements.warningPopup.addEventListener("click", deleteSeveralTasks);
  elements.warningPopup.addEventListener("click", closeWarningDeletionPopup);

  elements.selectionBarMenu.addEventListener("click", openKeyboardToAddATask);
  elements.batchDueDateBtn.addEventListener("click", showCalendar);
  elements.submitTask.addEventListener("click", addTask);
  document.addEventListener("click", addTaskByVioce);
  document.addEventListener("click", abortVoiceRecording);
  document.addEventListener("click", stopVoiceRecording);
  elements.showCompletedTasksBtn.addEventListener(
    "click",
    hideOrShowCompletedTasks,
  );
  elements.sectionButtonn.addEventListener("click", showSectionUi);
  elements.enterSectionNameBtn.addEventListener(
    "click",
    moveFocusOnSectionName,
  );
  elements.sectionDescriptionBtn.addEventListener(
    "click",
    moveFocusOnDescription,
  );
  elements.cancelSectionBtn.addEventListener("click", cancelAddingSection);
  elements.saveSectionBtn.addEventListener("click", saveSection);
  document.addEventListener("click", toggleSectionMenuVisibility);
  elements.sectionListContainer.addEventListener("click", revealKeyboard);
  elements.searchSectionList.addEventListener("click", revealKeyboard);
  document.addEventListener("click", toggleSectionListVisibility);

  document.addEventListener("click", warnSectionDeletion);
  document.addEventListener("click", editSection);
  document.addEventListener("click", duplicateSection);
  elements.terminalVisibilityToggler.addEventListener(
    "click",
    toggleTerminalActivation,
  );

  elements.closeTerminalEl.addEventListener("click", deactivateTerminal);
  elements.enlargeTerminalEl.addEventListener("click", enlargeTerminalContent);
  elements.shrinkTerminalEl.addEventListener("click", shrinkTerminalcontent);
  document.addEventListener("keydown", handleTerminaContantSizeByShortcuts);
  elements.showAppSettings.addEventListener("click", openSettingsPage);
  elements.closeSettingsEl.addEventListener("click", closeSettingsPage);
  elements.resetTerminalPositionEl.addEventListener(
    "click",
    resetTerminalPosition,
  );

  elements.resetTerminalSizeEl.addEventListener("click", resetTerminalSize);

  elements.searchTaskbtn.addEventListener("click", showSearchTasksUi);

  elements.exitSearchModebtn.addEventListener("click", exitSearchMode);
};

export const addTaskListeners = (list) => {
  list.addEventListener("click", revealManu);
  list.addEventListener("click", revealToolbar);
  list.addEventListener("click", closeToolbar);
  list.addEventListener("click", warnDeletion);
  list.addEventListener("click", duplicateTask);
  list.addEventListener("click", implementEditAndDescriptionMode);
  list.addEventListener("click", saveEditedTask);
  list.addEventListener("click", editDescriptionAndTask);
  list.addEventListener("click", exitEditMode);
  list.addEventListener("click", completeTask);
  list.addEventListener("click", moveTaskFromCompletedToActive);
  list.addEventListener("click", selectTasks);
  list.addEventListener("click", showCostumeCalendar);
  list.addEventListener("click", enterSubTaskModeUi);
  list.addEventListener("click", toggleSubTasksVisibility);
};

export const addDragAndDropListeners = (list) => {
  list.addEventListener("dragstart", dragStart);
  list.addEventListener("dragover", dragOver);
  list.addEventListener("dragenter", draggedEnter);
  list.addEventListener("dragleave", draggedLeave);
  list.addEventListener("drop", dropTarget);
  list.addEventListener("dragend", draggedEndTask);
};

export const initializeTerminalResizing = () => {
  createResizeHandles();

  elements.terminalContainer.addEventListener(
    "pointerdown",
    handleTerminalResizeStart,
  );

  elements.terminalContainer.addEventListener(
    "pointermove",
    handleTerminalResizeMove,
  );

  elements.terminalContainer.addEventListener(
    "pointerup",
    handleTerminalResizeEnd,
  );

  elements.terminalContainer.addEventListener(
    "pointercancel",
    handleTerminalResizeEnd,
  );

  elements.terminalContainer.addEventListener(
    "lostpointercapture",
    handleTerminalResizeEnd,
  );
};

export const initializeTerminalDragging = () => {
  elements.terminalContainer.addEventListener(
    "pointerdown",
    handleTerminalDragStart,
  );

  elements.terminalContainer.addEventListener(
    "pointermove",
    handleTerminalMove,
  );

  elements.terminalContainer.addEventListener(
    "pointerup",
    handleTerminalDragEnd,
  );

  elements.terminalContainer.addEventListener(
    "pointercancel",
    handleTerminalDragEnd,
  );

  elements.terminalContainer.addEventListener(
    "lostpointercapture",
    handleTerminalDragEnd,
  );
};
