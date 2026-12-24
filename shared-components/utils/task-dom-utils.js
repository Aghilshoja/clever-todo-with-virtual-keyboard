import {
  ACTIONS,
  ATTR,
  ATTR_STATES,
  HIDDEN,
  SEARCH_MODE,
  VISIBLE,
} from "../../constants/todo-constants.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { renderTask } from "../render-tasks.js";
import {
  handleMaxSubTaskLimit,
  renderSubtaskInItsParentToolbar,
} from "../subtask/add-subtask.js";
import { getOriginalTaskElements } from "../subtask/toggle-subtask-visibility.js";
import { appStateUi } from "../todo-states/states.js";

const applyCompletedTaskVisibility = (taskElement) => {
  const shouldCompletedTasksBeVisible =
    elements.showCompletedTasksBtn.dataset.isVisible === "true";

  if (shouldCompletedTasksBeVisible)
    taskElement.dataset.completedTaskVisiblity = false;
  else taskElement.dataset.completedTaskVisiblity = true;
};

// preserve expansion state in the search mode while operation on subtasks through the toolbar
const preserveSubtaskExpansionState = (
  taskElement,
  taskObject,
  targetContainer,
) => {
  const existingTaskElement = targetContainer.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskObject.id}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

  const expansionState = existingTaskElement?.getAttribute(
    "data-sub-tasks-expanded",
  );

  if (expansionState !== null && expansionState !== undefined) {
    taskElement.setAttribute("data-sub-tasks-expanded", expansionState);
    const iconHtml =
      expansionState === "collapsed"
        ? '<i class="fas fa-chevron-right" aria-hidden="true"></i>'
        : '<i class="fas fa-chevron-down" aria-hidden="true"></i>';

    const togglerBtn = taskElement.querySelector(
      `[${ACTIONS.SUBTASK_TOGGLER}]`,
    );

    togglerBtn.innerHTML = iconHtml;
  }
};

const setSubtaskVisibilityBasedOnParent = (
  taskElement,
  subtask,
  targetContainer,
) => {
  const { ancestors } = lists.default.getAncestorChain(
    subtask,
    subtask.source.sectionId,
  );

  const isAnyAncestorCollapsed = ancestors.some((ancestor) => {
    const ancestorElement = targetContainer.querySelector(
      `[${ATTR.TASK_ITEM}][data-id="${ancestor.id}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
    );

    return (
      ancestorElement?.getAttribute("data-sub-tasks-expanded") === "collapsed"
    );
  });

  taskElement.dataset[ATTR_STATES.SUBTASKS] = isAnyAncestorCollapsed
    ? HIDDEN.SUBTASKS
    : VISIBLE.SUBTASKS;
};

export const createTaskItem = (task, operationType) => {
  const template = document.createElement("div");
  template.innerHTML = renderTask(task, operationType);
  const taskItem = template.firstElementChild;
  taskItem.dataset.isCompleted = true;

  applyCompletedTaskVisibility(taskItem);

  return taskItem;
};

const removeTaskTreeFromDOM = (taskObject, targetList) => {
  const descendants = lists.default.getAllDescendants(taskObject.id);
  const taskIds = new Set([
    taskObject.id,
    ...descendants.map((task) => task.id),
  ]);

  targetList.querySelectorAll(`[${ATTR.TASK_ITEM}]`).forEach((element) => {
    if (taskIds.has(element.dataset.id)) {
      element.remove();
    }
  });
};

export const addSubtaskToggler = (parentTaskEl, subtasks) => {
  if (subtasks.length === 0) return;

  const mainSubTasksTogglerContainer = parentTaskEl.querySelector(
    `[${ATTR.MAIN_SUBTASK_TOGGLER_CONTAINER}]`,
  );

  if (mainSubTasksTogglerContainer) {
    const subTaskTogglerBtn = mainSubTasksTogglerContainer.querySelector(
      `[${ACTIONS.SUBTASK_TOGGLER}]`,
    );
    if (subTaskTogglerBtn)
      subTaskTogglerBtn.dataset[ATTR_STATES.MAIN_SUBTASK_TOGGLER] =
        VISIBLE.SUBTASK_TOGGLER;
  }

  const toolbarsubTaskTogglerEl = parentTaskEl.querySelector(
    `[${ACTIONS.TOOLBAR_SUBTASKS_TOGGLER}]`,
  );
  if (toolbarsubTaskTogglerEl)
    toolbarsubTaskTogglerEl.dataset[ATTR_STATES.TOOLBAR_SUBTASK_TOGGLER] =
      VISIBLE.SUBTASK_TOGGLER;
};

const applySubtaskIndentation = (taskElement, taskObject) => {
  if (!("parentTaskId" in taskObject)) return;

  const depth = lists.default.getSubtaskDepth(taskObject.parentTaskId);

  handleMaxSubTaskLimit(taskElement, depth);

  const nestingIndentEl = taskElement.querySelector(`[${ATTR.SUBTASK_INDENT}]`);

  if (nestingIndentEl) {
    nestingIndentEl.style.marginLeft = `${depth}rem`;
  }
};

const createCompletedSubtaskElement = (
  subtask,
  operationType,
  targetContainer,
) => {
  const taskElement = createTaskItem(subtask, operationType);

  if (subtask.parentTaskId) {
    taskElement.dataset.parentTaskId = subtask.parentTaskId;

    setSubtaskVisibilityBasedOnParent(taskElement, subtask, targetContainer);
  }

  preserveSubtaskExpansionState(taskElement, subtask, targetContainer);

  applySubtaskIndentation(taskElement, subtask);

  return taskElement;
};

export const getSubtaskInsertionAnchor = (taskObject, targetContainer) => {
  const parentId = taskObject.parentTaskId;

  if (!parentId) return null;

  const parentElement = [
    ...targetContainer.querySelectorAll(
      `[${ATTR.TASK_ITEM}]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
    ),
  ].find((element) => element.dataset.id === parentId);

  if (!parentElement) return null;

  const directChildren = lists.default
    .getAllDescendants(parentId)
    .filter(
      (task) => task.parentTaskId === parentId && task.id !== taskObject.id,
    );

  const taskElements = [
    ...targetContainer.querySelectorAll(
      `[${ATTR.TASK_ITEM}]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
    ),
  ];

  const directChildIds = new Set(directChildren.map((task) => task.id));

  // Find the last remaining direct child in DOM order.
  const lastDirectChild = taskElements
    .filter((element) => directChildIds.has(element.dataset.id))
    .at(-1);

  // If there are no remaining children, insert after the parent.
  if (!lastDirectChild) return parentElement;

  // Find the end of that child's entire subtree.
  const subtreeIds = new Set([
    lastDirectChild.dataset.id,
    ...lists.default
      .getAllDescendants(lastDirectChild.dataset.id)
      .map((task) => task.id),
  ]);

  return (
    taskElements
      .filter((element) => subtreeIds.has(element.dataset.id))
      .at(-1) ?? lastDirectChild
  );
};

const fixDecendantsOrder = (
  descendants,
  operationType,
  detachedElements,
  extraOperationType,
) => {
  const orderedDescendants = [];
  if (operationType === "duplication" || extraOperationType === "duplication") {
    document.querySelectorAll(`[data-duplicated-id]`).forEach((el) => {
      const task = descendants.find(
        (task) => task.id === el.dataset.duplicatedId,
      );

      if (task) orderedDescendants.push(task);
    });

    return orderedDescendants;
  }

  let detachedDOMElements = null;

  if (operationType === "undo-uncompletion") {
    detachedDOMElements = detachedElements;
  } else detachedDOMElements = getOriginalTaskElements();

  detachedDOMElements.forEach((el) => {
    const task = descendants.find((task) => task.id === el.dataset.id);

    if (task) {
      orderedDescendants.push(task);
    }
  });
  return orderedDescendants;
};

export const buildActiveTask = (task, operationType, targetContainer) => {
  const template = document.createElement("ul");
  template.innerHTML = renderTask(task, operationType);
  const taskItem = template.firstElementChild;

  if ("parentTaskId" in task) {
    taskItem.dataset.parentTaskId = task.parentTaskId;
    taskItem.dataset[ATTR_STATES.SUBTASKS] = VISIBLE.SUBTASKS;
    setSubtaskVisibilityBasedOnParent(taskItem, task, targetContainer);
  }

  preserveSubtaskExpansionState(taskItem, task, targetContainer);

  applySubtaskIndentation(taskItem, task);

  return taskItem;
};

export const updateDOM = (
  taskObject,
  operationType,
  detachedElements,
  extraOperationType,
  targetContainer = document,
  shouldRemoveTaskTree = true,
) => {
  const descendants = lists.default.getAllDescendants(taskObject.id);

  const orderdDecendants = fixDecendantsOrder(
    descendants,
    operationType,
    detachedElements,
    extraOperationType,
  );

  const allTasks = [taskObject, ...orderdDecendants];

  const renderedTasks = new Map();

  if (operationType !== "search" && shouldRemoveTaskTree) {
    removeTaskTreeFromDOM(taskObject, targetContainer);
  }

  const fragment = document.createDocumentFragment();

  allTasks.forEach((subtask) => {
    const element =
      subtask.isCompleted === true
        ? createCompletedSubtaskElement(subtask, operationType, targetContainer)
        : buildActiveTask(subtask, operationType, targetContainer);

    renderedTasks.set(subtask.id, element);
    fragment.appendChild(element);
  });

  // Rebuild toolbar relationships for this DOM representation.
  allTasks.forEach((task) => {
    const element = renderedTasks.get(task.id);

    const parentElement =
      renderedTasks.get(task.parentTaskId) ||
      targetContainer.querySelector(
        `[${ATTR.TASK_ITEM}][data-id="${task.parentTaskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
      );

    if (parentElement && element) {
      renderSubtaskInItsParentToolbar(parentElement, element, operationType);
    }

    addSubtaskToggler(element, lists.default.getAllDescendants(task.id));
  });

  return fragment;
};

const getSectionListOfSearchMode = (targetContainer) =>
  elements.searchSectionList.querySelector(
    `[${ATTR.SECTION_LIST}][data-id="${targetContainer.dataset.id}"]`,
  );

const updateSearchEmptyState = () => {
  const allTaskElements = elements.searchDefaultList.querySelectorAll(
    `[${ATTR.TASK_ITEM}]`,
  );

  const areAllTasksCompleted = [...allTaskElements].every(
    (el) => el.dataset.isCompleted === "true",
  );

  const areCompletedTasksHidden =
    elements.showCompletedTasksBtn.dataset.isVisible === "false";

  if (areAllTasksCompleted && areCompletedTasksHidden) {
    elements.defaultEmptyEl.textContent =
      "Start typing to search tasks. you can toggle completed tasks visibiity from settings";
    elements.defaultEmptyEl.hidden = false;
  }
};

const insertAfterLastSubtask = (taskObject, list, fragment) => {
  const searchAnchor = getSubtaskInsertionAnchor(taskObject, list);

  if (searchAnchor) {
    list.insertBefore(fragment, searchAnchor.nextSibling);
  } else list.appendChild(fragment);
};

const getSearchTargetContainer = (taskObject, targetContainer) => {
  if (taskObject.source.type === "section") {
    return getSectionListOfSearchMode(targetContainer);
  }

  return elements.searchDefaultList;
};

export const putSubtaskAtTheEnd = (taskObject, targetContainer) => {
  const OPERATION_TYPE = "completion";

  // Build the original DOM representation.
  const fragment = updateDOM(
    taskObject,
    OPERATION_TYPE,
    undefined,
    undefined,
    targetContainer,
    true,
  );

  const parentId = taskObject.parentTaskId;

  if (!parentId) {
    targetContainer.appendChild(fragment);
  } else {
    const anchor = getSubtaskInsertionAnchor(taskObject, targetContainer);

    if (anchor) {
      targetContainer.insertBefore(fragment, anchor.nextSibling);
    } else {
      targetContainer.appendChild(fragment);
    }
  }

  // Build the search representation separately.
  if (appStateUi.searchMode !== SEARCH_MODE) return;

  const searchTargetContainer = getSearchTargetContainer(
    taskObject,
    targetContainer,
  );

  if (!searchTargetContainer) {
    updateSearchEmptyState();
    return;
  }

  const searchFragment = updateDOM(
    taskObject,
    OPERATION_TYPE,
    undefined,
    undefined,
    searchTargetContainer,
    true,
  );

  if (!parentId) {
    searchTargetContainer.appendChild(searchFragment);
  } else {
    insertAfterLastSubtask(taskObject, searchTargetContainer, searchFragment);
  }

  updateSearchEmptyState();
};
