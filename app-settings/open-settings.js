import { ATTR_STATES, VISIBLE } from "../constants/todo-constants.js";
import { elements } from "../todos-controller/todos-controller.js";

const openSettingsPage = () => {
  elements.settingsContainerEl.dataset[ATTR_STATES.SETTINGS_CONTAINER] =
    VISIBLE.SETTINGS_CONTAINER;
};

export { openSettingsPage };
