document.addEventListener("DOMContentLoaded", () => {
  const todoInput = document.getElementById("todo-input");
  const addTaskButton = document.getElementById("add-task-btn");
  const todoList = document.getElementById("todo-list");
  const emptyState = document.getElementById("empty-state");
  const taskCounter = document.getElementById("task-counter");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");
  const filterButtons = document.querySelectorAll(".filter-btn");
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  let currentFilter = "all";
  renderAll();
  addTaskButton.addEventListener("click", addTask);
  todoInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTask();
  });
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderAll();
    });
  });
  clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    renderAll();
  });
  function addTask() {
    const taskText = todoInput.value.trim();
    if (taskText === "") return;

    const newTask = {
      id: Date.now(),
      text: taskText,
      completed: false,
    };
    tasks.push(newTask);
    saveTasks();
    todoInput.value = "";
    renderAll();
  }

  function renderAll() {
    todoList.innerHTML = "";

    const visibleTasks = tasks.filter((task) => {
      if (currentFilter === "active") return !task.completed;
      if (currentFilter === "completed") return task.completed;
      return true;
    });

    visibleTasks.forEach((task) => renderTask(task));

    emptyState.style.display = visibleTasks.length === 0 ? "block" : "none";

    const remaining = tasks.filter((t) => !t.completed).length;
    taskCounter.textContent = `${remaining} task${remaining !== 1 ? "s" : ""} left`;
  }

  function renderTask(task) {
    const li = document.createElement("li");
    li.setAttribute("data-id", task.id);
    if (task.completed) li.classList.add("completed");
    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    li.appendChild(span);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    li.addEventListener("click", (e) => {
      if (e.target.tagName === "BUTTON" || e.target.tagName === "INPUT") return;
      task.completed = !task.completed;
      saveTasks();
      renderAll();
    });
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      renderAll();
    });
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const input = document.createElement("input");
      input.type = "text";
      input.className = "edit-input";
      input.value = task.text;
      li.replaceChild(input, span);
      input.focus();
      const finishEdit = () => {
        const newText = input.value.trim();
        if (newText !== "") task.text = newText;
        saveTasks();
        renderAll();
      };
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") finishEdit();
      });
      input.addEventListener("blur", finishEdit);
    });

    todoList.appendChild(li);
  }
  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }
});
