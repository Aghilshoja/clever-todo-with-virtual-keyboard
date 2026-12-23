import { PLACEHOLDERS } from "../../constants/keyboard-constants.js";
import {
  ACTIONS,
  ACTIVE,
  ADD_SECTION,
  ATTR_STATES,
  EDIT_MODES,
  HIDDEN,
  INACTIVE,
  SEARCH_MODE,
} from "../../constants/todo-constants.js";
import { virtualKeyboard } from "../../keyboard-controler/keyboard-controler.js";
import { closeKeyboard } from "../../keyboard-view/closeKeyboardOnBodyClick.js";
import { disableSubmitIfInputEmpty } from "../../keyboard-view/keyboard-input-behavior.js";
import { keyboardUiState } from "../../keyboard-view/keyboard-states/states.js";
import { toggleKeyboard } from "../../keyboard-view/toggle-keyboard.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";
import {
  truncateSectionDescription,
  truncateSectionName,
} from "../truncate-task.js";
import { createSection } from "./section-dom-operation.js";
import {
  fadeKeyboardOptions,
  hideOrShowTaskEmptyStateBasedOnSections,
  renderPlaceholder,
  restoreDraftedTask,
} from "./section-helpers.js";

const resetSectionFormFields = () => {
  elements.sectionDescriptionBtn.textContent = PLACEHOLDERS.SECTION_DESCRIPTION;
  elements.enterSectionNameBtn.textContent = PLACEHOLDERS.SECTION_NAME;
  elements.enterSectionNameBtn.style.display = "block";
  elements.sectionDescriptionBtn.style.display = "block";
};

const cancelAddingSection = () => {
  keyboardUiState.activePlaceholder = PLACEHOLDERS.ENTER_TASK;
  elements.sectionFormContainer.dataset[ATTR_STATES.FORM_SECTION] =
    INACTIVE.FORM_SECTION;

  fadeKeyboardOptions((el) => delete el.dataset[ATTR_STATES.UNRELATED_ELS]);
  elements.circleEl.after(elements.inputElement);

  if (elements.inputElement.classList.contains("section-name")) {
    elements.inputElement.classList.remove("section-name");
  }

  renderPlaceholder();
  disableSubmitIfInputEmpty();
  restoreDraftedTask();
  resetSectionFormFields();
  appStateUi.addSectionMode = null;
  closeKeyboard();
};

const finalizeSectionCreation = () => {
  cancelAddingSection();
  truncateSectionName();
  truncateSectionDescription();
  hideOrShowTaskEmptyStateBasedOnSections();
};

const commitSectionFieldText = () => {
  if (appStateUi.lastClickedEl) {
    appStateUi.lastClickedEl.textContent = elements.inputElement.textContent;

    const className = "sections__enter-section-description";

    if (appStateUi.lastClickedEl.classList.contains(className)) {
      appStateUi.sectionObject.description = elements.inputElement.textContent;
    } else {
      appStateUi.sectionObject.sectionName = elements.inputElement.textContent;
    }
  }

  if (elements.inputElement.classList.contains("section-name")) {
    elements.inputElement.classList.remove("section-name");
  }

  resetSectionFormFields();
};

const addSection = () => {
  commitSectionFieldText();

  const section = createSection();
  elements.sectionListContainer.appendChild(section);
  elements.circleEl.after(elements.inputElement);
  elements.sectionFormContainer.dataset[ATTR_STATES.FORM_SECTION] =
    INACTIVE.FORM_SECTION;

  lists.default.sections.push(appStateUi.sectionObject);
  finalizeSectionCreation();
};

const buildSectionDescriptionTemplate = () => {
  const { id, description } = appStateUi.sectionObject;

  const button = document.createElement("button");

  button.className = "section-item__description button-reset fs word-wrap";
  button.dataset.id = id;
  button.dataset.action = "edit-section-description";
  button.dataset.truncateText = description;
  button.textContent = description;

  return button;
};

const updateSectionElements = (sectionNameEls, sectionDescriptionEls) => {
  const { sectionName, description } = appStateUi.sectionObject;

  sectionNameEls.forEach((sectionNameEl) => {
    sectionNameEl.textContent = sectionName;
    sectionNameEl.dataset.truncateText = sectionName;
  });

  sectionDescriptionEls.forEach((el) => {
    el.textContent = description;
    el.dataset.truncateText = description;
  });

  if (!sectionDescriptionEls.length && description) {
    sectionNameEls.forEach((el) => {
      el.after(buildSectionDescriptionTemplate());
    });
  }
};

const editSectionInSearch = () => {
  commitSectionFieldText();
  finalizeSectionCreation();

  const { id } = appStateUi.sectionObject;

  const sectionNameEls = document.querySelectorAll(
    `[${ACTIONS.EDIT_SECTION_NAME}][data-id="${id}"]`,
  );

  const sectionDescriptionEls = document.querySelectorAll(
    `[${ACTIONS.EDIT_SECTION_DESCRIPTION}][data-id="${id}"]`,
  );

  updateSectionElements(sectionNameEls, sectionDescriptionEls);

  elements.exitSearchModebtn.after(elements.inputElement);

  elements.unrelatedKeyboardOptions.forEach(
    (fade) => (fade.dataset[ATTR_STATES.UNRELATED_ELS] = HIDDEN.UNRELATED_ELS),
  );
};

const editSection = () => {
  commitSectionFieldText();
  finalizeSectionCreation();

  const { id } = appStateUi.sectionObject;
  const sectionNameEl = document.querySelector(
    `[${ACTIONS.EDIT_SECTION_NAME}][data-id="${id}"]`,
  );

  const sectionDescriptionEl = document.querySelector(
    `[${ACTIONS.EDIT_SECTION_DESCRIPTION}][data-id="${id}"]`,
  );

  updateSectionElements(
    sectionNameEl ? [sectionNameEl] : [],
    sectionDescriptionEl ? [sectionDescriptionEl] : [],
  );
};

const saveSection = () => {
  const isAddSection = appStateUi.addSectionMode === ADD_SECTION.SECTION;
  const isEditSection = appStateUi.activeMode === EDIT_MODES.EDIT_SECTION;

  if (isAddSection) {
    addSection();
    appStateUi.addSectionMode = null;
    appStateUi.sectionObject = null;
  } else if (isEditSection) {
    appStateUi.searchMode === SEARCH_MODE
      ? editSectionInSearch()
      : editSection();
    appStateUi.activeMode = EDIT_MODES.NO_MODES;
    appStateUi.sectionObject = null;
  }
  elements.inputElement.classList.add("max-height");
  closeKeyboard();
};

const enterSectioFormUi = () => {
  elements.sectionFormContainer.dataset[ATTR_STATES.FORM_SECTION] =
    ACTIVE.FORM_SECTION;
  keyboardUiState.activePlaceholder = PLACEHOLDERS.SECTION_NAME;

  fadeKeyboardOptions(
    (el) => (el.dataset[ATTR_STATES.UNRELATED_ELS] = HIDDEN.UNRELATED_ELS),
  );

  toggleKeyboard();
  elements.enterSectionNameBtn.style.display = "none";
  elements.enterSectionNameBtn.after(elements.inputElement);
  elements.inputElement.classList.add("section-name");

  appStateUi.lastClickedEl = elements.enterSectionNameBtn;
  elements.saveSectionBtn.disabled = true;
  renderPlaceholder();
  elements.inputElement.classList.remove("max-height");
};

const showSectionUi = () => {
  const sectionObject = {
    id: lists.default.generateId(),
    sectionName: null,
    description: null,
    tasks: [],
  };

  appStateUi.sectionObject = sectionObject;

  appStateUi.addSectionMode = ADD_SECTION.SECTION;
  enterSectioFormUi();
  virtualKeyboard.updateAutoCaps();
};

export { saveSection, showSectionUi, cancelAddingSection, enterSectioFormUi };
