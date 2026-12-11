
const regions = {
    "Dodoma": [-6.163, 35.751],
    "Dar es Salaam": [-6.792, 39.208],
    "Arusha": [-3.386, 36.683],
    "Kilimanjaro": [-3.334, 37.340],
    "Tanga": [-5.068, 39.098],
    "Morogoro": [-6.823, 37.663],
    "Mwanza": [-2.516, 32.917],
    "Geita": [-2.872, 32.229],
    "Kagera": [-1.332, 31.812],
    "Shinyanga": [-3.661, 33.423],
    "Simiyu": [-2.800, 33.990],
    "Mara": [-1.500, 33.800],
    "Tabora": [-5.016, 32.800],
    "Kigoma": [-4.876, 29.626],
    "Katavi": [-6.343, 31.069],
    "Rukwa": [-7.966, 31.616],
    "Mbeya": [-8.900, 33.460],
    "Songwe": [-9.108, 32.936],
    "Iringa": [-7.770, 35.690],
    "Njombe": [-9.333, 34.767],
    "Ruvuma": [-10.683, 35.650],
    "Lindi": [-9.997, 39.716],
    "Mtwara": [-10.273, 40.183],
    "Pwani": [-6.766, 38.916],
    "Manyara": [-4.217, 35.750],
    "Singida": [-4.817, 34.750],
    "Kaskazini Pemba": [-5.060, 39.730],
    "Kusini Pemba": [-5.245, 39.766],
    "Kaskazini Unguja": [-5.880, 39.290],
    "Kusini Unguja": [-6.300, 39.500],
    "Mjini Magharibi": [-6.165, 39.202]
};

const regionSelect = document.getElementById("regionSelect");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const gpsButton = document.getElementById("gpsButton");
const locationStatus = document.getElementById("locationStatus");

// Weka mikoa yote kwenye dropdown
Object.keys(regions).forEach(region => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    regionSelect.appendChild(option);
});

// Majina ya hali ya hewa
function weatherDescription(code) {
    const descriptions = {
        0: "Anga safi",
        1: "Jua kiasi",
        2: "Mawingu kiasi",
        3: "Mawingu mengi",
        45: "Ukungu",
        48: "Ukungu mzito",
        51: "Manyunyu mepesi",
        53: "Manyunyu",
        55: "Manyunyu mengi",
        61: "Mvua nyepesi",
        63: "Mvua ya wastani",
        65: "Mvua kubwa",
        71: "Theluji nyepesi",
        73: "Theluji",
        75: "Theluji nyingi",
        80: "Mvua za vipindi",
        81: "Mvua za wastani",
        82: "Mvua kubwa za vipindi",
        95: "Mvua na radi",
        96: "Mvua na radi",
        99: "Mvua kali na radi"
    };

    return descriptions[code] || "Hali ya hewa haijulikani";
}

function weatherEmoji(code) {
    if (code === 0) return "☀️";
    if ([1, 2].includes(code)) return "🌤️";
    if ([3, 45, 48].includes(code)) return "☁️";
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    if ([71, 73, 75].includes(code)) return "❄️";
    return "🌡️";
}

// Pata jina la eneo kwa coordinates
async function getPlaceName(latitude, longitude) {
    try {
        const url =
            `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&language=en&format=json`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Location lookup failed");

        const data = await response.json();
        const place = data.results?.[0];

        if (place) {
            return place.name + ", Tanzania";
        }
    } catch (error) {
        console.log("Jina la eneo halikupatikana:", error);
    }

    return "Eneo langu, Tanzania";
}

// Pata hali ya hewa
async function loadWeather(latitude, longitude, locationName) {
    document.getElementById("city").textContent = locationName;
    document.getElementById("description").textContent = "Inapakia taarifa...";
    document.getElementById("hourlyForecast").textContent = "Inapakia...";
    document.getElementById("dailyForecast").textContent = "Inapakia...";

    try {
        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
            `&hourly=temperature_2m,precipitation_probability,weather_code` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
            `&timezone=auto&forecast_days=7`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather API imeshindwa kujibu");
        }

        const data = await response.json();
        const current = data.current;

        document.getElementById("city").textContent = locationName;
        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m) + "°C";

        document.getElementById("weatherIcon").textContent =
            weatherEmoji(current.weather_code);

        document.getElementById("description").textContent =
            weatherDescription(current.weather_code);

        document.getElementById("feelsLike").textContent =
            "Inahisiwa kama: " +
            Math.round(current.apparent_temperature) + "°C";

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("rain").textContent =
            (data.hourly.precipitation_probability[0] ?? 0) + "%";

        document.getElementById("updatedTime").textContent =
            "Muda wa taarifa: " + current.time.replace("T", " ");

        // Utabiri wa saa 12
        const hourlyBox = document.getElementById("hourlyForecast");
        hourlyBox.innerHTML = "";

        const currentHour = data.hourly.time.findIndex(
            time => time >= current.time
        );

        for (let i = Math.max(0, currentHour); i < Math.max(0, currentHour) + 12; i++) {
            if (i >= data.hourly.time.length) break;

            const hour = data.hourly.time[i].split("T")[1];

            hourlyBox.innerHTML += `
                <div class="hour-card">
                    <p>${hour}</p>
                    <h2>${weatherEmoji(data.hourly.weather_code[i])}</h2>
                    <p><b>${Math.round(data.hourly.temperature_2m[i])}°C</b></p>
                    <p>🌧️ ${data.hourly.precipitation_probability[i] ?? 0}%</p>
                </div>
            `;
        }

        // Utabiri wa siku 7
        const dailyBox = document.getElementById("dailyForecast");
        dailyBox.innerHTML = "";

        const days = [
            "Jumapili", "Jumatatu", "Jumanne", "Jumatano",
            "Alhamisi", "Ijumaa", "Jumamosi"
        ];

        data.daily.time.forEach((date, i) => {
            const dayName = i === 0
                ? "Leo"
                : days[new Date(date + "T12:00:00").getDay()];

            dailyBox.innerHTML += `
                <div class="day-card">
                    <div>
                        <b>${dayName}</b>
                        <p>${date}</p>
                    </div>
                    <div>
                        ${weatherEmoji(data.daily.weather_code[i])}
                    </div>
                    <div>
                        <b>${Math.round(data.daily.temperature_2m_max[i])}°C</b>
                        /
                        ${Math.round(data.daily.temperature_2m_min[i])}°C
                    </div>
                </div>
            `;
        });

    } catch (error) {
        console.error(error);
        document.getElementById("description").textContent =
            "Imeshindikana kupata taarifa. Angalia internet yako.";
        document.getElementById("hourlyForecast").textContent =
            "Taarifa hazijapatikana.";
        document.getElementById("dailyForecast").textContent =
            "Taarifa hazijapatikana.";
    }
}

// Search ya mji au mkoa
async function searchCity() {
    const query = cityInput.value.trim();

    if (!query) {
        locationStatus.textContent = "Tafadhali andika jina la mji au mkoa.";
        return;
    }

    searchButton.disabled = true;
    locationStatus.textContent = "Inatafuta eneo...";

    try {
        const url =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Search imeshindwa");

        const data = await response.json();

        const results = (data.results || []).filter(place =>
            place.country_code === "TZ"
        );

        const resultsBox = document.getElementById("searchResults");
        resultsBox.innerHTML = "";

        if (results.length === 0) {
            locationStatus.textContent =
                "Eneo halijapatikana Tanzania. Jaribu jina jingine.";
            return;
        }

        locationStatus.textContent = "Chagua eneo unalotaka:";

        results.forEach(place => {
            const button = document.createElement("button");
            button.className = "search-result";

            button.textContent =
                place.name + (place.admin1 ? ", " + place.admin1 : "");

            button.onclick = () => {
                resultsBox.innerHTML = "";
                cityInput.value = place.name;
                locationStatus.textContent = "Eneo limepatikana.";

                regionSelect.value = "";
                loadWeather(
                    place.latitude,
                    place.longitude,
                    place.name + ", Tanzania"
                );
            };

            resultsBox.appendChild(button);
        });

    } catch (error) {
        locationStatus.textContent =
            "Tatizo la internet au huduma ya search.";
    } finally {
        searchButton.disabled = false;
    }
}

searchButton.addEventListener("click", searchCity);

cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") searchCity();
});

// Chagua mkoa
regionSelect.addEventListener("change", () => {
    const region = regionSelect.value;

    if (!region) return;

    const coordinates = regions[region];

    document.getElementById("searchResults").innerHTML = "";
    cityInput.value = "";
    locationStatus.textContent = "Inatafuta hali ya hewa ya " + region;

    loadWeather(
        coordinates[0],
        coordinates[1],
        region + ", Tanzania"
    );
});

// GPS ya mtumiaji
function getUserLocation() {
    if (!navigator.geolocation) {
        locationStatus.textContent =
            "Browser yako haiungi mkono GPS.";
        return;
    }

    gpsButton.disabled = true;
    locationStatus.textContent = "Inatafuta GPS yako...";

    function success(position) {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const accuracy = Math.round(position.coords.accuracy);

        locationStatus.textContent =
            "GPS imefanikiwa. Usahihi wa makadirio: mita " + accuracy;

        regionSelect.value = "";
        cityInput.value = "";

        gpsButton.disabled = false;

        loadWeather(
            latitude,
            longitude,
            "Eneo langu"
        );

        getPlaceName(latitude, longitude).then(name => {
            document.getElementById("city").textContent = name;
        });
    }

    function finalError(error) {
        gpsButton.disabled = false;

        if (error.code === 1) {
            locationStatus.textContent =
                "Ruhusa ya Location imekataliwa. Ruhusu Location kwenye simu.";
        } else if (error.code === 2) {
            locationStatus.textContent =
                "Location haijapatikana. Hakikisha GPS imewashwa.";
        } else {
            locationStatus.textContent =
                "GPS imechelewa. Jaribu tena.";
        }
    }

    function secondAttempt() {
        locationStatus.textContent =
            "GPS imechelewa. Inajaribu njia nyingine...";

        navigator.geolocation.getCurrentPosition(
            success,
            finalError,
            {
                enableHighAccuracy: false,
                timeout: 20000,
                maximumAge: 120000
            }
        );
    }

    navigator.geolocation.getCurrentPosition(
        success,
        secondAttempt,
        {
            enableHighAccuracy: true,
            timeout: 12000,
            maximumAge: 30000
        }
    );
}

gpsButton.addEventListener("click", getUserLocation);

// Fungua app kwa hali ya hewa ya Dodoma
loadWeather(
    regions["Dodoma"][0],
    regions["Dodoma"][1],
    "Dodoma, Tanzania"
);
