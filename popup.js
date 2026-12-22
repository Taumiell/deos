(() => {
  if (typeof HTMLDialogElement === "undefined") return;
  const order = document.querySelector(".order-form");
  const intake = new Map(
    [...document.querySelectorAll("dialog.project-notice")].map((dialog) => {
      const close = dialog.querySelector(".project-notice__close");
      let opener = null;
      let beganOutside = false;

      function show(trigger) {
        if (dialog.open) return;
        opener = trigger;
        beganOutside = false;
        dialog.showModal();
      }
      function outside(event) {
        if (event.target !== dialog) return false;
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom;
      }
      function dismiss() {
        if (!dialog.open) return;
        const target = opener;
        dialog.close();
        target?.focus({ preventScroll: true });
      }
      close?.addEventListener("click", dismiss);
      dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        dismiss();
      });
      dialog.addEventListener("pointerdown", (event) => { beganOutside = outside(event); });
      dialog.addEventListener("pointercancel", () => { beganOutside = false; });
      dialog.addEventListener("click", (event) => {
        if (beganOutside && outside(event)) dismiss();
        beganOutside = false;
      });
      dialog.addEventListener("close", () => {
        if (dialog.open) return;
        const target = opener;
        opener = null;
        target?.focus({ preventScroll: true });
      });
      return [dialog.id, show];
    })
  );

  document.querySelectorAll("[data-project-notice], [data-author-contact]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      intake.get(trigger.getAttribute("aria-controls"))?.(trigger);
    });
  });
  const showOrderNotice = () => intake.get("project-notice")?.(order?.querySelector("[data-project-notice]"));
  order?.addEventListener("submit", (event) => {
    event.preventDefault();
    showOrderNotice();
  });
  order?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing || !(event.target instanceof HTMLInputElement) ||
      !["text", "tel"].includes(event.target.type)) return;
    event.preventDefault();
    showOrderNotice();
  });
})();
