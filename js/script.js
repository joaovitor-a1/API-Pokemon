const container = document.getElementById("cards-container");
const loadMoreBtn = document.getElementById("load-more");
const searchInput = document.getElementById("search");
const filterType = document.getElementById("filter-type");

let offset = 0;
const limit = 150;
let allPokemons = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

let timeout; // delay

//  Buscar Pokémons 
async function fetchPokemons() {
    try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
        const data = await response.json();

        const promises = data.results.map(p =>
            fetch(p.url).then(res => res.json())
        );

        const newPokemons = await Promise.all(promises);

        allPokemons = [...allPokemons, ...newPokemons];

        renderPokemons();

    } catch (error) {
        console.error("Erro:", error);
    }
}

//  Criar CARD
function createCard(pokemon) {
    const card = document.createElement("div");  //Criação do elemento

//Definição de cor por tipo
    const mainType = pokemon.types[0].type.name;
    card.classList.add("card", mainType);

    //botão favorito
    const fav = document.createElement("div");
    fav.classList.add("favorite");

    if (favorites.includes(pokemon.id)) {
        fav.classList.add("Active");
        fav.innerHTML = "♥";
    } else {
        fav.innerHTML = "♡";
    }

    fav.addEventListener("click", () => {
        fav.classList.toggle("Active");

        if (favorites.includes(pokemon.id)) {
            favorites = favorites.filter(id => id !== pokemon.id);
            fav.innerHTML = "♡";
        } else {
            favorites.push(pokemon.id);
            fav.innerHTML = "♥";
        }

        localStorage.setItem("favorites", JSON.stringify(favorites));
    });
	
//Conteúdo do card (informações do pokemon)
    card.innerHTML = `
        <img src="${pokemon.sprites.front_default}">
        <h3>${pokemon.name.toUpperCase()}</h3>
        <p>ID: ${pokemon.id}</p>
        <p>${pokemon.types.map(t => t.type.name).join(", ")}</p>
    `;

//Coloca o elemento (card) dentro do container html   
    card.appendChild(fav); //Inserção no HTML
    container.appendChild(card);
}

//  Renderizar lista 
function renderPokemons() {
    container.innerHTML = "";

    let filtered = [...allPokemons];

    //  filtro por tipo
    const typeValue = filterType.value;
    if (typeValue !== "all") {
        filtered = filtered.filter(p =>
            p.types.some(t => t.type.name === typeValue)
        );
    }

    filtered.forEach(pokemon => createCard(pokemon));
}

//  BUSCA 
searchInput.addEventListener("input", () => {
    clearTimeout(timeout);

    timeout = setTimeout(async () => {
        const value = searchInput.value.toLowerCase().trim();

        // vazio → volta lista normal
        if (value === "") {
            renderPokemons();
            return;
        }

        
        if (value.length < 2 && isNaN(value)) {
            return;
        }

        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${value}`);

            if (!response.ok) throw new Error();

            const pokemon = await response.json();

            container.innerHTML = "";
            createCard(pokemon);

        } catch {
            container.innerHTML = "<p>Pokémon não encontrado</p>";
        }

    }, 500); // delay 
});

//  Filtro
filterType.addEventListener("change", renderPokemons);

//  Botão carregar mais
loadMoreBtn.addEventListener("click", () => {
    offset += limit;
    fetchPokemons();
});

//  Inicial
fetchPokemons();