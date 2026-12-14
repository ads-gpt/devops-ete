const form = document.getElementById("note-form");
const input = document.getElementById("note-text");
const list = document.getElementById("notes");
const status = document.getElementById("status");

async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

function render(notes) {
  list.replaceChildren();
  for (const note of notes) {
    const item = document.createElement("li");

    const body = document.createElement("div");
    const text = document.createElement("span");
    text.textContent = note.text;
    const time = document.createElement("time");
    time.textContent = new Date(note.createdAt).toLocaleString();
    body.append(text, time);

    const remove = document.createElement("button");
    remove.className = "remove";
    remove.textContent = "Delete";
    remove.addEventListener("click", async () => {
      await run(() => request(`/api/notes/${note.id}`, { method: "DELETE" }));
    });

    item.append(body, remove);
    list.append(item);
  }
}

async function load() {
  render(await request("/api/notes"));
}

async function run(action) {
  status.textContent = "";
  try {
    await action();
    await load();
  } catch (err) {
    status.textContent = err.message;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await run(() =>
    request("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: input.value }),
    })
  );
  input.value = "";
  input.focus();
});

run(load);
