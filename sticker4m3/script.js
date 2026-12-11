"use strict";

const preview = document.querySelector("#sticker-preview");
const controls = document.querySelector(".preview-controls");
const buttons = [...document.querySelectorAll(".background-button")];

if (preview && controls && buttons.length) {
  controls.hidden = false;
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      preview.dataset.background = button.dataset.background;
      buttons.forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
    });
  });
}
