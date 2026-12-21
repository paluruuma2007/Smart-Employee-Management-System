const $ = id => document.getElementById(id);

const STORAGE_KEY = "smartEmployeeManager";

let employees = [];
let editingId = null;

// Load saved employees
try {
  const saved = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  if (Array.isArray(saved)) {
    employees = saved;
  }
} catch {
  employees = [];
}

// Save employee data
function saveData() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(employees)
    );
  } catch {
    alert("Unable to save data in browser storage.");
  }
}

// Format salary
function formatSalary(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);
}

// Get today's local date
function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

// Create DOM elements
function createElement(tag, text, className = "") {
  const element = document.createElement(tag);

  element.textContent = text;

  if (className) {
    element.className = className;
  }

  return element;
}

// Update dashboard
function updateDashboard() {
  const activeEmployees = employees.filter(
    employee => employee.status === "Active"
  );

  const departmentCount = new Set(
    employees.map(employee => employee.department)
  ).size;

  const payroll = activeEmployees.reduce(
    (sum, employee) => sum + Number(employee.salary),
    0
  );

  $("total").textContent = employees.length;
  $("active").textContent = activeEmployees.length;
  $("departments").textContent = departmentCount;
  $("payroll").textContent = formatSalary(payroll);
}

// Reset form
function resetForm() {
  $("employeeForm").reset();
  $("joining").value = today();

  editingId = null;

  $("formTitle").textContent = "Add Employee";
  $("saveBtn").textContent = "Add Employee";
  $("cancelBtn").hidden = true;
}

// Edit employee
function editEmployee(id) {
  const employee = employees.find(
    item => item.id === id
  );

  if (!employee) return;

  editingId = id;

  $("name").value = employee.name;
  $("email").value = employee.email;
  $("department").value = employee.department;
  $("role").value = employee.role;
  $("salary").value = employee.salary;
  $("joining").value = employee.joining;
  $("status").value = employee.status;

  $("formTitle").textContent = "Edit Employee";
  $("saveBtn").textContent = "Save Changes";
  $("cancelBtn").hidden = false;

  $("name").focus();

  $("employeeForm").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Delete employee
function deleteEmployee(id) {
  if (!confirm("Delete this employee?")) return;

  employees = employees.filter(
    employee => employee.id !== id
  );

  if (editingId === id) {
    resetForm();
  }

  saveData();
  render();
}

// Display employee directory
function render() {
  updateDashboard();

  const search = $("search").value
    .trim()
    .toLowerCase();

  const department = $("filter").value;

  const filtered = employees.filter(employee => {
    const searchable = [
      employee.name,
      employee.email,
      employee.role
    ].join(" ").toLowerCase();

    return searchable.includes(search) &&
      (!department || employee.department === department);
  });

  const list = $("employeeList");
  list.replaceChildren();

  filtered.forEach(employee => {
    const row = document.createElement("tr");

    // Name and email
    const identity = document.createElement("td");

    identity.append(
      createElement("strong", employee.name),
      createElement("small", employee.email)
    );

    // Status badge
    const statusCell = document.createElement("td");

    const statusClass = employee.status
      .toLowerCase()
      .replaceAll(" ", "-");

    statusCell.append(
      createElement(
        "span",
        employee.status,
        "badge " + statusClass
      )
    );

    // Action buttons
    const actionCell = document.createElement("td");
    const actions = createElement("div", "", "actions");

    const editBtn = createElement("button", "Edit");
    const deleteBtn = createElement(
      "button",
      "Delete",
      "delete"
    );

    editBtn.addEventListener("click", () => {
      editEmployee(employee.id);
    });

    deleteBtn.addEventListener("click", () => {
      deleteEmployee(employee.id);
    });

    actions.append(editBtn, deleteBtn);
    actionCell.append(actions);

    row.append(
      identity,
      createElement("td", employee.department),
      createElement("td", employee.role),
      createElement("td", formatSalary(employee.salary)),
      createElement("td", employee.joining),
      statusCell,
      actionCell
    );

    list.append(row);
  });

  $("empty").hidden = filtered.length > 0;
}

// Add or update employee
$("employeeForm").addEventListener("submit", event => {
  event.preventDefault();

  const employee = {
    name: $("name").value.trim(),
    email: $("email").value.trim(),
    department: $("department").value,
    role: $("role").value.trim(),
    salary: Number($("salary").value),
    joining: $("joining").value,
    status: $("status").value
  };

  if (!employee.name || !employee.role) {
    alert("Enter an employee name and job role.");
    return;
  }

  const duplicate = employees.some(item =>
    item.email.toLowerCase() === employee.email.toLowerCase() &&
    item.id !== editingId
  );

  if (duplicate) {
    alert("An employee with this email already exists.");
    return;
  }

  if (editingId !== null) {
    employees = employees.map(item =>
      item.id === editingId
        ? { ...item, ...employee }
        : item
    );
  } else {
    const id = Date.now() + "-" +
      Math.random().toString(36).slice(2);

    employees.unshift({ id, ...employee });
  }

  saveData();
  resetForm();
  render();
});

// Event listeners
$("cancelBtn").addEventListener("click", resetForm);
$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);

// Initialize application
resetForm();
render();