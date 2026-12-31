import { ACTIONS, ATTR } from "../../constants/todo-constants.js";
import { elements } from "../../todos-controller/todos-controller.js";
import { highlightSearchMatches } from "../render-tasks.js";
import { appStateUi } from "../todo-states/states.js";

const createSection = (operationType) => {
  const sectionName = appStateUi.sectionObject.sectionName ?? "";
  const sectionId = appStateUi.sectionObject.id;
  const sectionDescription = appStateUi.sectionObject.description ?? "";

  const displayedSectionName =
    operationType === "search"
      ? highlightSearchMatches(sectionName, elements.inputElement.textContent)
      : sectionName;

  const displaySectionDescription =
    operationType === "search"
      ? highlightSearchMatches(
          sectionDescription,
          elements.inputElement.textContent,
        )
      : sectionDescription;

  // Section
  const newSection = document.createElement("section");

  newSection.classList.add("section-item");
  newSection.dataset.id = sectionId;
  newSection.setAttribute(ATTR.SECTION_ITEM, "");

  // Section bar
  const sectionBar = document.createElement("div");

  sectionBar.classList.add("section-item__bar");

  // Section header
  const sectionHeader = document.createElement("header");

  sectionHeader.classList.add("section-item__head");

  // Section name button
  const sectionNameBtn = document.createElement("button");

  sectionNameBtn.classList.add(
    "section-item__name",
    "button-reset",
    "fs",
    "word-wrap",
  );

  sectionNameBtn.dataset.id = sectionId;
  sectionNameBtn.setAttribute("data-action", "edit-section-name");
  sectionNameBtn.dataset.truncateText = sectionName;
  sectionNameBtn.append(displayedSectionName);

  sectionHeader.appendChild(sectionNameBtn);

  // Section description button
  if (displaySectionDescription) {
    const sectionDescriptionBtn = document.createElement("button");

    sectionDescriptionBtn.classList.add(
      "section-item__description",
      "button-reset",
      "fs",
      "word-wrap",
    );

    sectionDescriptionBtn.dataset.id = sectionId;
    sectionDescriptionBtn.setAttribute(
      "data-action",
      "edit-section-description",
    );
    sectionDescriptionBtn.dataset.truncateText = sectionDescription;

    sectionDescriptionBtn.append(displaySectionDescription);

    sectionHeader.appendChild(sectionDescriptionBtn);
  }

  // Section actions
  const sectionActions = document.createElement("div");

  sectionActions.classList.add("section-item__actions");

  // Section menu wrapper
  const sectionMenuWrapper = document.createElement("div");

  sectionMenuWrapper.classList.add("section-item__menu-wrapper");

  // More options button
  const moreOptionsBtn = document.createElement("button");

  moreOptionsBtn.classList.add("section-item__more", "button-reset", "fs");

  moreOptionsBtn.dataset.id = sectionId;
  moreOptionsBtn.setAttribute("data-action", "more-section-options");
  moreOptionsBtn.setAttribute("aria-label", "more options");
  moreOptionsBtn.setAttribute("title", "more options");

  const moreOptionsIcon = document.createElement("i");

  moreOptionsIcon.className = "fas fa-ellipsis";

  moreOptionsBtn.appendChild(moreOptionsIcon);

  // Section menu
  const sectionMenu = document.createElement("ul");

  sectionMenu.classList.add("section-item__menu");

  sectionMenu.dataset.id = sectionId;
  sectionMenu.setAttribute("role", "menu");
  sectionMenu.setAttribute("data-section-menu-state", "closed");
  sectionMenu.setAttribute("data-section-menu", "");

  const menuItems = [
    {
      action: "add-task-to-section",
      label: "Add task",
      ariaLabel: "add a task to section list",
    },
    {
      action: "edit-section",
      label: "Edit section",
      ariaLabel: "edit section",
    },
    {
      action: "move-section",
      label: "Move section",
      ariaLabel: "move section to another list",
    },
    {
      action: "duplicate-section",
      label: "Duplicate section",
      ariaLabel: "duplicate section",
    },
    {
      action: "delete-section",
      label: "Delete section",
      ariaLabel: "delete section",
    },
  ];

  menuItems.forEach((item) => {
    const menuItem = document.createElement("li");

    const menuItemBtn = document.createElement("button");

    menuItemBtn.classList.add("section-item__menu-item", "button-reset", "fs");

    menuItemBtn.setAttribute("data-action", item.action);
    menuItemBtn.setAttribute("aria-label", item.ariaLabel);
    menuItemBtn.setAttribute("title", item.ariaLabel);
    menuItemBtn.dataset.id = sectionId;
    menuItemBtn.textContent = item.label;

    menuItem.appendChild(menuItemBtn);
    sectionMenu.appendChild(menuItem);
  });

  sectionMenuWrapper.append(moreOptionsBtn, sectionMenu);

  // Section list toggler
  const sectionListToggler = document.createElement("button");

  sectionListToggler.classList.add("button-reset");
  sectionListToggler.dataset.id = sectionId;
  sectionListToggler.setAttribute("data-action", "data-section-list-toggler");

  const sectionListTogglerIcon = document.createElement("i");

  sectionListTogglerIcon.className = "fas fa-chevron-right";

  sectionListToggler.appendChild(sectionListTogglerIcon);

  // Assemble section actions
  sectionActions.append(sectionMenuWrapper, sectionListToggler);

  // Assemble section bar
  sectionBar.append(sectionHeader, sectionActions);

  // Section tasks list
  const sectionTasksList = document.createElement("ul");

  sectionTasksList.classList.add("section-item__tasks");

  sectionTasksList.dataset.id = sectionId;
  sectionTasksList.setAttribute(ATTR.SECTION_LIST, "");
  sectionTasksList.hidden = true;

  // Assemble section
  newSection.append(sectionBar, sectionTasksList);

  if (operationType !== "search") return newSection;

  const existingSection = elements.searchSectionList.querySelector(
    `[${ATTR.SECTION_ITEM}][data-id="${sectionId}"]`,
  );

  if (existingSection) {
    const existingSectionList = existingSection.querySelector(
      `[${ATTR.SECTION_LIST}]`,
    );

    const existingToggler = existingSection.querySelector(
      `[${ACTIONS.SECTION_LIST_TOGGLER}]`,
    );

    const newSectionList = newSection.querySelector(`[${ATTR.SECTION_LIST}]`);

    const newToggler = newSection.querySelector(
      `[${ACTIONS.SECTION_LIST_TOGGLER}]`,
    );

    newSectionList.hidden = existingSectionList.hidden;

    newToggler.querySelector("i").className =
      existingToggler.querySelector("i").className;

    return newSection;
  }

  return newSection;
};

export { createSection };
