// Funções utilitárias
function daysUntil(dateISO) {
  const now = new Date();
  const target = new Date(dateISO);
  const diff = target - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function loadFoods() {
  const data = localStorage.getItem("foods");
  return data ? JSON.parse(data) : [];
}

function saveFoods(foods) {
  localStorage.setItem("foods", JSON.stringify(foods));
}

// Renderização
function renderFoods(filter = "all") {
  const list = document.getElementById("foodList");
  list.innerHTML = "";
  let foods = loadFoods();

  if (filter === "near") foods = foods.filter((f) => daysUntil(f.date) <= 3);
  if (filter === "future") foods = foods.filter((f) => daysUntil(f.date) > 3);

  if (foods.length === 0) {
    list.innerHTML = "<p>Nenhum alimento encontrado.</p>";
    return;
  }

  foods.forEach((food, index) => {
    const days = daysUntil(food.date);
    const card = document.createElement("div");
    card.className = "food-card";
    card.style.borderLeftColor = days <= 3 ? "#ef4444" : "#06b6d4";

    card.innerHTML = `
      <h3>${food.name}</h3>
      <p>${food.quantity} unidade(s) — ${food.location}</p>
      <p>Validade: <span class="expire ${days <= 3 ? "near" : "ok"}">${
      food.date
    }</span></p>
      <button class="delete-btn" data-index="${index}">✖</button>
    `;

    list.appendChild(card);
  });

  // Ação para excluir individualmente
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = e.target.dataset.index;
      deleteFood(index);
    });
  });
}

// Comunicação simulada com API
async function sendToAPI(food) {
  console.log("📤 Enviando dados para API (simulado via fetch)...", food);
  const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(food),
  });
  const data = await response.json();
  console.log("📥 Resposta da API:", data);
}

// Cadastro
document.getElementById("foodForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const quantity = parseInt(document.getElementById("quantity").value);
  const date = document.getElementById("date").value;
  const location = document.getElementById("location").value.trim();

  if (!name || !date || !location) return alert("Preencha todos os campos.");

  const newFood = { name, quantity, date, location };

  await sendToAPI(newFood);

  const foods = loadFoods();
  foods.push(newFood);
  saveFoods(foods);
  renderFoods();

  e.target.reset();
  alert("Alimento cadastrado com sucesso!");
});

// Popular exemplos
document.getElementById("seed").addEventListener("click", () => {
  const today = new Date();
  const addDays = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().split("T")[0];
  };

  const samples = [
    {
      name: "Leite UHT 1L",
      quantity: 6,
      date: addDays(2),
      location: "Igreja São José",
    },
    {
      name: "Iogurte Natural",
      quantity: 10,
      date: addDays(5),
      location: "Escola Bairro Verde",
    },
    {
      name: "Pão Integral",
      quantity: 4,
      date: addDays(1),
      location: "Mercado Local",
    },
  ];

  saveFoods(samples);
  renderFoods();
  alert("Exemplos carregados!");
});

// Excluir alimento individual
function deleteFood(index) {
  const foods = loadFoods();
  const removed = foods.splice(index, 1);
  saveFoods(foods);
  renderFoods();
  alert(`Alimento "${removed[0].name}" removido.`);
}

// Excluir todos
document.getElementById("deleteAll").addEventListener("click", () => {
  if (confirm("Tem certeza que deseja excluir TODOS os alimentos?")) {
    localStorage.removeItem("foods");
    renderFoods();
    alert("Todos os alimentos foram removidos!");
  }
});

// Filtro
document.getElementById("filter").addEventListener("change", (e) => {
  renderFoods(e.target.value);
});

// Inicialização
window.addEventListener("DOMContentLoaded", renderFoods);
