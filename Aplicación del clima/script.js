// INFORMACIÓN DE LA API Y KEY DE WEATHERAPI
const API_KEY = "39551f1805984c2bad670122252711"; 
const BASE_URL = "https://api.weatherapi.com/v1";

// LLAMADOS PARA EL DOM
const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');

const errorElement = document.getElementById('error-message');
const weatherDataContainer = document.getElementById('weather-data-container');
const currentCard = document.getElementById('current-weather-card');
const forecastContainer = document.getElementById('forecast-container');


// Definimos function para los errores de búsqueda de clima
function displayError(message) {
    errorElement.textContent = message;
    errorElement.classList.remove('hidden');
    weatherDataContainer.classList.add('hidden');
    currentCard.innerHTML = `<h2>Error</h2>`;
    forecastContainer.innerHTML = '';
}

// También para limpiar los mensajes de error
function clearError() {
    errorElement.classList.add('hidden');
}

// function para guardar la última ciudad buscada (Requisito 5)
function saveLastCity(city) {
    localStorage.setItem('lastCity', city);
}

// Creación de la tarjeta del pronóstico para el día buscado (Requisito 2)
function createForecastCard(dayData) {
    // Busca el día actual para mostrarlo como principal
    const dayName = new Date(dayData.date).toLocaleDateString('es-ES', { weekday: 'short' });
    const maxTemp = dayData.day.maxtemp_c;
    const iconUrl = dayData.day.condition.icon;

    const card = document.createElement('div');
    card.className = 'forecast-day-card';
    card.innerHTML = `
        <h3>${dayName}</h3>
        <img src="${iconUrl}" alt="${dayData.day.condition.text}" style="width: 50px;">
        <p style="font-size: 1.5em; font-weight: bold;">${maxTemp}°C</p>
    `;
    return card;
}

//Funcionalidades aplicadas en el uso de la web (fetch)

async function fetchWeather(city) {
    clearError();
    weatherDataContainer.classList.add('hidden');
    currentCard.innerHTML = `<h2>Buscando ${city}...</h2>`;

    // Solicitamos los próximos días
    const url = `${BASE_URL}/forecast.json?key=${API_KEY}&q=${city}&days=6&lang=es`;

    try {
        const response = await fetch(url);
        
        // Manejo de error de la API aplicado
        if (!response.ok) {
            const errorData = await response.json();
            const message = errorData.error ? errorData.error.message : 'Error al obtener los datos del clima.';
            throw new Error(`Código ${response.status}: ${message}`);
        }

        const data = await response.json();

        // Llama al clima actual
        renderCurrentWeather(data.location, data.current);

        // Llamamos a los próximos días.
        renderForecast(data.forecast.forecastday.slice(2, 6));

        // Se guarda la ciudad
        saveLastCity(data.location.name);

        weatherDataContainer.classList.remove('hidden'); // Mostramos los datos
        
    } catch (error) {
        // 4. Manejo de Errores
        console.error('Fetch Error:', error);
        displayError(`No pudimos obtener el clima para "${city}", lo sentimos, intenta de nuevo.`);
    }
}

// Render de la tarjeta

function renderCurrentWeather(location, current) {
    const cityName = location.name;
    const country = location.country;
    const temp = current.temp_c;
    const description = current.condition.text;
    const iconUrl = current.condition.icon;
    const humidity = current.humidity;
    const localTime = new Date(location.localtime).toLocaleDateString('es-ES', { 
        weekday: 'long', day: 'numeric', month: 'long' 
    });

    currentCard.innerHTML = `
        <h2>${cityName}, ${country}</h2>
        <p class="date">${localTime}</p>
        <div style="display:flex; align-items:center; justify-content:center; flex-direction: column;">
            <img src="${iconUrl}" alt="${description}" style="width: 100px;">
            <p class="weather-deg">${temp}°C</p>
        </div>
        <p class="weather-condition">${description}</p>
        <p class="humidity">Humedad: ${humidity}%</p>
    `;
}

function renderForecast(forecastDays) {
    // Limpiar el contenedor antes de añadir nuevos datos
    forecastContainer.innerHTML = ''; 

    // Se añaden las tarjetas de pronóstico al DOM en su respectivo orden y actualizado
    forecastDays.forEach(day => {
        const card = createForecastCard(day);
        forecastContainer.appendChild(card);
    });
}


// Manejo de la ciudad que busca el usuario
form.addEventListener('submit', function(e) {
    e.preventDefault(); 
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    } else {
        displayError('Por favor, ingresa una ciudad válida.');
    }
});

// Llamamos a la última ciudad buscada para que se muestre
document.addEventListener('DOMContentLoaded', () => {
    const lastCity = localStorage.getItem('lastCity');

    if (lastCity) {
        cityInput.value = lastCity;
        fetchWeather(lastCity);
    } else {
        // Se muestra mensaje de bienvenida si es la primera vez entrand al sitio y no hay ciudad guardada.
        weatherDataContainer.classList.add('hidden');
        displayError('¡Bienvenido! Utiliza la barra de búsqueda para comenzar, te sugerimos poner la ciudad junto con el país para una búsqueda más exacta.');
    }
});