// Datos de demostración para el directorio y el mercadito.
const places = [
  {
    id: "parque-heredia",
    name: "Parque Central de Heredia",
    type: "Parque · Heredia",
    description: "Punto céntrico para pasear y visitar el entorno del centro herediano.",
    features: { rampa: "Acceso con rampa", bano: "Baño adaptado cercano", lesco: "Apoyo LESCO" },
    rating: 4.4,
    votes: 28
  },
  {
    id: "oxigeno",
    name: "Oxígeno Human Playground",
    type: "Centro comercial · Heredia",
    description: "Centro comercial con servicios, espacios de descanso y rutas accesibles.",
    features: { rampa: "Rampas y ascensores", bano: "Baño adaptado", lesco: "Atención LESCO" },
    rating: 4.6,
    votes: 41
  },
  {
    id: "hospital-san-vicente",
    name: "Hospital San Vicente de Paúl",
    type: "Salud · Heredia",
    description: "Centro hospitalario regional; consulta antes sobre accesos y servicios disponibles.",
    features: { rampa: "Ingreso accesible", bano: "Baño adaptado", lesco: null },
    rating: 4.1,
    votes: 19
  },
  {
    id: "museo-nacional",
    name: "Museo Nacional de Costa Rica",
    type: "Cultura · San José",
    description: "Espacio cultural en el centro de San José con visitas y actividades para público diverso.",
    features: { rampa: "Ruta accesible", bano: "Baño adaptado", lesco: "Actividades con LESCO" },
    rating: 4.3,
    votes: 23
  }
];

const products = [
  { name: "Rampa portátil", price: 35000, icon: "♿", description: "Apoyo plegable para salvar desniveles pequeños." },
  { name: "Arnés para perro guía", price: 24000, icon: "🦮", description: "Arnés de apoyo para perros de asistencia." },
  { name: "Bastón plegable", price: 15000, icon: "🦯", description: "Ligero y fácil de guardar al desplazarse." },
  { name: "Kit de emergencia accesible", price: 18000, icon: "🧰", description: "Artículos básicos para preparar una salida." }
];

const whatsappNumber = "50684845403";
const activeFilters = new Set();
const userRatings = new Map();
const placeList = document.querySelector("#place-list");
const productGrid = document.querySelector("#product-grid");
const filterStatus = document.querySelector("#filter-status");

function starsMarkup(rating) {
  const full = Math.round(rating);
  return `${"★".repeat(full)}${"☆".repeat(5 - full)}`;
}

function renderPlaces() {
  const visiblePlaces = places.filter((place) =>
    [...activeFilters].every((filter) => Boolean(place.features[filter]))
  );

  placeList.innerHTML = visiblePlaces.map((place) => {
    const rating = userRatings.get(place.id) ?? place.rating;
    const tags = Object.values(place.features).filter(Boolean);
    const ratingLabel = userRatings.has(place.id)
      ? `Tu calificación: ${rating} de 5`
      : `Calificación de ejemplo: ${place.rating} de 5, ${place.votes} opiniones`;

    return `
      <article class="place-card" aria-labelledby="title-${place.id}">
        <div class="place-top">
          <div><h3 id="title-${place.id}">${place.name}</h3><span class="place-type">${place.type}</span></div>
          <div class="rating-display" aria-label="${ratingLabel}"><span class="star" aria-hidden="true">${starsMarkup(rating)}</span> ${rating.toFixed(1)}</div>
        </div>
        <p class="place-desc">${place.description}</p>
        <ul class="feature-list" aria-label="Características accesibles">${tags.map((tag) => `<li>${tag}</li>`).join("")}</ul>
        <div class="place-actions">
          <div class="rate-control" role="group" aria-label="Califica ${place.name}">
            <span>Tu nota</span>
            ${[1, 2, 3, 4, 5].map((value) => `<button class="star-button ${value <= (userRatings.get(place.id) || 0) ? "selected" : ""}" type="button" data-rate="${place.id}" data-value="${value}" aria-label="Calificar con ${value} ${value === 1 ? "estrella" : "estrellas"}" aria-pressed="${userRatings.get(place.id) === value}">★</button>`).join("")}
          </div>
          <button class="whatsapp-button" type="button" data-share="${place.id}"><span aria-hidden="true">↗</span> Compartir por WhatsApp</button>
        </div>
      </article>`;
  }).join("");

  filterStatus.textContent = visiblePlaces.length
    ? `${visiblePlaces.length} ${visiblePlaces.length === 1 ? "lugar encontrado" : "lugares encontrados"}.`
    : "No encontramos lugares con esos filtros. Prueba quitando alguno.";
}

function renderProducts() {
  productGrid.innerHTML = products.map((product) => `
    <article class="product-card">
      <div class="product-art" aria-hidden="true">${product.icon}</div>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="product-price">₡${product.price.toLocaleString("es-CR")}</div>
      <button class="product-button" type="button" data-product="${product.name}">Consultar por WhatsApp</button>
    </article>`).join("");
}

function openWhatsApp(message) {
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    if (activeFilters.has(filter)) activeFilters.delete(filter);
    else activeFilters.add(filter);
    button.setAttribute("aria-pressed", String(activeFilters.has(filter)));
    renderPlaces();
  });
});

document.querySelector("#clear-filters").addEventListener("click", () => {
  activeFilters.clear();
  document.querySelectorAll(".filter-chip").forEach((button) => button.setAttribute("aria-pressed", "false"));
  renderPlaces();
});

placeList.addEventListener("click", (event) => {
  const rateButton = event.target.closest("[data-rate]");
  if (rateButton) {
    userRatings.set(rateButton.dataset.rate, Number(rateButton.dataset.value));
    renderPlaces();
    return;
  }

  const shareButton = event.target.closest("[data-share]");
  if (shareButton) {
    const place = places.find((item) => item.id === shareButton.dataset.share);
    const rating = userRatings.get(place.id) ?? place.rating;
    const features = Object.values(place.features).filter(Boolean).join(", ");
    openWhatsApp(`Lugar: ${place.name} (${place.type})\nCalificación: ${rating}/5 estrellas\nCaracterísticas accesibles: ${features}\n\nInformación de demostración de AbleTogether.`);
  }
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-product]");
  if (!button) return;
  const product = products.find((item) => item.name === button.dataset.product);
  openWhatsApp(`Hola, quisiera consultar por: ${product.name} (₡${product.price.toLocaleString("es-CR")}).`);
});

renderPlaces();
renderProducts();
