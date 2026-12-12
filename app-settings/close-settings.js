import { ATTR_STATES, HIDDEN } from "../constants/todo-constants.js";
import { elements } from "../todos-controller/todos-controller.js";

const closeSettingsPage = () => {
  elements.settingsContainerEl.dataset[ATTR_STATES.SETTINGS_CONTAINER] =
    HIDDEN.SETTINGS_CONTAINER;
};

export { closeSettingsPage };
