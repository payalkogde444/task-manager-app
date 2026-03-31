document.addEventListener("DOMContentLoaded", () => {

  const title = document.getElementById("title");
  const description = document.getElementById("description");
  const dueDate = document.getElementById("dueDate");
  const status = document.getElementById("status");
  const blockedBy = document.getElementById("blockedBy");
  const saveBtn = document.getElementById("saveBtn");
  const taskList = document.getElementById("taskList");
  const search = document.getElementById("search");
  const filter = document.getElementById("filter");

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

  // Load tasks
  renderTasks();
  populateDropdown();

  // Draft load
  title.value = localStorage.getItem("draftTitle") || "";
  description.value = localStorage.getItem("draftDesc") || "";

  // Draft save
  title.addEventListener("input", () => localStorage.setItem("draftTitle", title.value));
  description.addEventListener("input", () => localStorage.setItem("draftDesc", description.value));

  // Save Task
  saveBtn.addEventListener("click", async () => {
    if (!title.value.trim()) return;

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    await new Promise(res => setTimeout(res, 2000)); // delay

    const newTask = {
      id: Date.now(),
      title: title.value,
      description: description.value,
      dueDate: dueDate.value,
      status: status.value,
      blockedBy: blockedBy.value || null
    };

    tasks.push(newTask);
    saveTasks();

    clearForm();
    renderTasks();
    populateDropdown();

    saveBtn.disabled = false;
    saveBtn.textContent = "Save Task";
  });

  // Render Tasks
  function renderTasks() {
    taskList.innerHTML = "";

    const searchText = search.value.toLowerCase();

    tasks
      .filter(task => 
        task.title.toLowerCase().includes(searchText) &&
        (filter.value === "all" || task.status === filter.value)
      )
      .forEach(task => {

        const li = document.createElement("li");

        // Check blocking
        let isBlocked = false;
        if (task.blockedBy) {
          const parent = tasks.find(t => t.id == task.blockedBy);
          if (parent && parent.status !== "Done") {
            isBlocked = true;
          }
        }

        if (isBlocked) li.classList.add("blocked");

        li.innerHTML = `
          <div>
            <strong>${task.title}</strong>
            <p>${task.description}</p>
            <small>${task.dueDate}</small>
            <br/>
            <span class="status">${task.status}</span>
          </div>
          <button>Delete</button>
        `;

        // Toggle status
        li.addEventListener("click", (e) => {
          if (e.target.tagName === "BUTTON" || isBlocked) return;

          if (task.status === "To-Do") task.status = "In Progress";
          else if (task.status === "In Progress") task.status = "Done";

          saveTasks();
          renderTasks();
        });

        // Delete
        li.querySelector("button").addEventListener("click", (e) => {
          e.stopPropagation();
          tasks = tasks.filter(t => t.id !== task.id);
          saveTasks();
          renderTasks();
          populateDropdown();
        });

        taskList.appendChild(li);
      });
  }

  function populateDropdown() {
    blockedBy.innerHTML = `<option value="">No Dependency</option>`;
    tasks.forEach(task => {
      blockedBy.innerHTML += `<option value="${task.id}">${task.title}</option>`;
    });
  }

  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  function clearForm() {
    title.value = "";
    description.value = "";
    dueDate.value = "";
    status.value = "To-Do";
    blockedBy.value = "";

    localStorage.removeItem("draftTitle");
    localStorage.removeItem("draftDesc");
  }

  search.addEventListener("input", renderTasks);
  filter.addEventListener("change", renderTasks);

});