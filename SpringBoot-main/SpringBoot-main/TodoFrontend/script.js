// Shared script for login, register, and todos pages
const SERVER_URL = "http://localhost:8080";
const token = localStorage.getItem("token");

// Login
function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch(`${SERVER_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
        .then(response => response.json())
        .then(data => {
            localStorage.setItem("token", data.token);
            window.location.href = "todos.html";
        })
        .catch(error => alert("Login failed"));
}

// Register
function register() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch(`${SERVER_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
        .then(response => {
            if (response.ok) {
                alert("Registration successful, please login!");
                window.location.href = "login.html";
            } else {
                return response.json().then(data => alert(data.message));
            }
        });
}

// Todos — CREATE UI card
function createTodoCard(todo) {
    const card = document.createElement("div");
    card.className = "todo-card";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.isCompleted;
    checkbox.addEventListener("change", function () {
        const updatedTodo = { ...todo, isCompleted: checkbox.checked };
        updateTodoStatus(updatedTodo);
    });

    const span = document.createElement("span");
    span.textContent = todo.title;

    if (todo.isCompleted) {
        span.style.textDecoration = "line-through";
        span.style.color = "#aaa";
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "X";
    deleteBtn.onclick = () => deleteTodo(todo.id);

    card.appendChild(checkbox);
    card.appendChild(span);
    card.appendChild(deleteBtn);

    return card;
}


// Load todos
function loadTodos() {
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    fetch(`${SERVER_URL}/api/v1/todo`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` }
    })
        .then(response => {
            if (!response.ok) throw new Error("Failed to fetch todos");
            return response.json();
        })
        .then(todos => {
            const todoList = document.getElementById("todo-list");
            todoList.innerHTML = "";

            if (!todos || todos.length === 0) {
                todoList.innerHTML = `<p id="empty-message">No todos yet. Add one below!!</p>`;
            } else {
                todos.forEach(todo => todoList.appendChild(createTodoCard(todo)));
            }
        })
        .catch(() => {
            document.getElementById("todo-list").innerHTML =
                `<p style="color:red">Failed to load todos</p>`;
        });
}

// Add todo
function addTodo() {
    const input = document.getElementById("new-todo");
    const todoText = input.value.trim();
    if (!todoText) return;

    fetch(`${SERVER_URL}/api/v1/todo/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
        title: todoText,
        description: todoText,   // using same value or you can modify UI later
        isCompleted: false
})


    })
        .then(response => {
            if (!response.ok) throw new Error("Failed to add todo");
            input.value = "";
            loadTodos();
        })
        .catch(error => alert(error.message));
}

// Update todo
function updateTodoStatus(todo) {
    fetch(`${SERVER_URL}/api/v1/todo`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(todo)
    })
        .then(() => loadTodos())
        .catch(() => alert("Failed to update todo"));
}

// Delete todo
function deleteTodo(id) {
    fetch(`${SERVER_URL}/api/v1/todo/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    })
        .then(() => loadTodos())
        .catch(() => alert("Failed to delete todo"));
}

// Init
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("todo-list")) loadTodos();
});
