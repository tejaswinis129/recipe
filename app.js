(() => {
  /* =======================
     STATE
  ======================= */
  const recipes = [
    {
      id: 1,
      title: "Veg Pasta",
      type: "veg",
      description: "Delicious creamy veg pasta",
      ingredients: ["pasta", "cream", "vegetables"],
      steps: ["Boil pasta", "Cook veggies", "Mix everything"]
    },
    {
      id: 2,
      title: "Chicken Curry",
      type: "non-veg",
      description: "Spicy chicken curry",
      ingredients: ["chicken", "spices", "onion"],
      steps: ["Marinate chicken", "Cook masala", "Add chicken"]
    },
    {
      id: 3,
      title: "Paneer Fry",
      type: "veg",
      description: "Crispy paneer fry",
      ingredients: ["paneer", "oil", "spices"],
      steps: ["Cut paneer", "Fry paneer", "Add spices"]
    }
  ];

  let currentFilter = "all";
  let currentSort = "default";
  let searchQuery = "";
  let favorites = JSON.parse(localStorage.getItem("recipeFavorites")) || [];
  let debounceTimer;

  /* =======================
     DOM REFERENCES
  ======================= */
  const recipeContainer = document.getElementById("recipe-container");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const sortSelect = document.getElementById("sort-select");
  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("clear-search");
  const recipeCounter = document.getElementById("recipe-counter");

  /* =======================
     UI HELPERS
  ======================= */
  const updateCounter = (shown, total) => {
    recipeCounter.textContent = `Showing ${shown} of ${total} recipes`;
  };

  const isFavorite = id => favorites.includes(id);

  /* =======================
     FAVORITES
  ======================= */
  const toggleFavorite = id => {
    if (isFavorite(id)) {
      favorites = favorites.filter(fid => fid !== id);
    } else {
      favorites.push(id);
    }
    localStorage.setItem("recipeFavorites", JSON.stringify(favorites));
    updateDisplay();
  };

  /* =======================
     FILTERS
  ======================= */
  const applySearch = list => {
    if (!searchQuery) return list;

    const query = searchQuery.toLowerCase();

    return list.filter(recipe => {
      const titleMatch = recipe.title.toLowerCase().includes(query);
      const ingredientMatch = recipe.ingredients.some(ing =>
        ing.toLowerCase().includes(query)
      );
      const descriptionMatch = recipe.description.toLowerCase().includes(query);

      return titleMatch || ingredientMatch || descriptionMatch;
    });
  };

  const applyFilter = list => {
    switch (currentFilter) {
      case "veg":
        return list.filter(r => r.type === "veg");
      case "non-veg":
        return list.filter(r => r.type === "non-veg");
      case "favorites":
        return list.filter(r => favorites.includes(r.id));
      default:
        return list;
    }
  };

  const applySort = list => {
    if (currentSort === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  };

  /* =======================
     RENDERING
  ======================= */
  const createRecipeCard = recipe => {
    const card = document.createElement("div");
    card.className = "recipe-card";

    card.innerHTML = `
      <span class="favorite-btn ${isFavorite(recipe.id) ? "favorite" : ""}"
            data-id="${recipe.id}">♥</span>

      <h3>${recipe.title}</h3>
      <p>${recipe.description}</p>

      <p class="toggle">Show Ingredients</p>
      <ul class="hidden">
        ${recipe.ingredients.map(i => `<li>${i}</li>`).join("")}
      </ul>
    `;

    const toggle = card.querySelector(".toggle");
    const list = card.querySelector("ul");

    toggle.addEventListener("click", () => {
      list.classList.toggle("hidden");
      toggle.textContent = list.classList.contains("hidden")
        ? "Show Ingredients"
        : "Hide Ingredients";
    });

    card.querySelector(".favorite-btn").addEventListener("click", e => {
      toggleFavorite(Number(e.target.dataset.id));
    });

    return card;
  };

  const renderRecipes = list => {
    recipeContainer.innerHTML = "";
    list.forEach(recipe => recipeContainer.appendChild(createRecipeCard(recipe)));
  };

  /* =======================
     MAIN DISPLAY
  ======================= */
  const updateDisplay = () => {
    let result = applySearch(recipes);
    result = applyFilter(result);
    result = applySort(result);

    updateCounter(result.length, recipes.length);
    renderRecipes(result);
  };

  /* =======================
     EVENTS
  ======================= */
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      updateDisplay();
    });
  });

  sortSelect.addEventListener("change", e => {
    currentSort = e.target.value;
    updateDisplay();
  });

  searchInput.addEventListener("input", e => {
    clearTimeout(debounceTimer);
    clearSearchBtn.classList.remove("hidden");

    debounceTimer = setTimeout(() => {
      searchQuery = e.target.value.trim();
      updateDisplay();
    }, 300);
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    updateDisplay();
  });

  /* =======================
     INIT
  ======================= */
  const init = () => {
    console.log("Recipe App Initialized 🚀");
    updateDisplay();
  };

  init();
})();
