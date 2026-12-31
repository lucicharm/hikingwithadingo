(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const summary = document.getElementById("error-summary");
  const fields = [...form.querySelectorAll("input[required], textarea[required]")];

  // Show our own accessible messages in place of the browser's pop-up bubbles
  form.noValidate = true;

  const messageFor = (field) => {
    if (!field.value.trim()) return `Enter ${field.labels[0].textContent.toLowerCase()}.`;
    if (field.validity.typeMismatch) return "Enter an email address like name@example.com.";
    return "";
  };

  const check = (field) => {
    const message = messageFor(field);
    const error = document.getElementById(`${field.id}-error`);
    error.textContent = message;
    error.hidden = !message;
    field.setAttribute("aria-invalid", String(Boolean(message)));
    if (message) field.setAttribute("aria-describedby", error.id);
    else field.removeAttribute("aria-describedby");
    return message;
  };

  fields.forEach((field) =>
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") check(field);
    }),
  );

  form.addEventListener("submit", (event) => {
    const errors = fields.map((field) => [field, check(field)]).filter(([, message]) => message);
    summary.hidden = !errors.length;
    if (!errors.length) return;

    event.preventDefault();
    const heading = document.createElement("h2");
    heading.textContent = "Please fix the following:";
    const list = document.createElement("ul");
    errors.forEach(([field, message]) => {
      const link = document.createElement("a");
      link.href = `#${field.id}`;
      link.textContent = message;
      link.addEventListener("click", (click) => {
        click.preventDefault();
        field.focus();
      });
      const item = document.createElement("li");
      item.append(link);
      list.append(item);
    });
    summary.replaceChildren(heading, list);
    summary.focus();
  });
})();
