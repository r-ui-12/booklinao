// Glass dialogs that replace the browser's confirm() / prompt().
function ask(d) {
  if (typeof window !== "undefined" && window.__blAsk) return window.__blAsk(d);
  return Promise.resolve(d.type === "prompt" ? window.prompt(d.message) : window.confirm(d.message));
}

export const askConfirm = (message, opts = {}) => ask({ type: "confirm", message, ...opts });
export const askPrompt = (message, opts = {}) => ask({ type: "prompt", message, ...opts });

// For <form onSubmit={(e) => guardSubmit(e, "Are you sure?")}>
export function guardSubmit(e, message, opts) {
  const form = e.currentTarget;
  if (form.dataset.confirmed) {
    delete form.dataset.confirmed;
    return;
  }
  e.preventDefault();
  askConfirm(message, opts).then((ok) => {
    if (ok) {
      form.dataset.confirmed = "1";
      form.requestSubmit();
    }
  });
}