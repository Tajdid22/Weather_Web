const API_KEY = "723bdde9d5cae43fc3281adf4994bfec";
const cityEl = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const result = document.getElementById("result");
const forecastEl = document.getElementById("forecast");
const errorEl = document.getElementById("error");
const thankyou = document.querySelector(".thankyou");

async function getWeather(city) {
  errorEl.textContent = "";
  result.classList.add("hidden");
  forecastEl.classList.add("hidden");
  thankyou.classList.add("hidden");

  result.innerHTML = `<div style="text-align:center;">☁️ Loading...</div>`;

  if (!city) {
    errorEl.textContent = "⚠️ শহরের নাম দিন";
    return;
  }

  try {
    // Current weather
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&appid=${API_KEY}&units=metric`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();

    // Dynamic Temp Color
    let tempColor =
      data.main.temp > 30
        ? "tomato"
        : data.main.temp < 15
        ? "skyblue"
        : "lightgreen";

    const html = `
      <h2>${data.name}, ${data.sys.country}</h2>
      <img src="https://openweathermap.org/img/wn/${
        data.weather[0].icon
      }@2x.png" alt="${data.weather[0].description}">
      <div class="weather">
        <div>🌡️ Temp: <b style="color:${tempColor}">${
      data.main.temp
    }°C</b></div>
        <div>🌬️ Wind: <b>${data.wind.speed} m/s</b></div>
        <div>☁️ Sky: <b>${data.weather[0].description}</b></div>
        <div>💧 Humidity: <b>${data.main.humidity}%</b></div>
      </div>`;

    result.innerHTML = html;
    result.classList.remove("hidden");

    // 3-day Forecast
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
      city
    )}&appid=${API_KEY}&units=metric`;

    const forecastRes = await fetch(forecastURL);
    const forecastData = await forecastRes.json();

    let days = {};
    forecastData.list.forEach((item) => {
      let date = item.dt_txt.split(" ")[0];
      if (!days[date]) {
        days[date] = item;
      }
    });

    let forecastHTML = "<h3>📅 3-Day Forecast</h3><div class='weather'>";
    let count = 0;
    for (let day in days) {
      if (count >= 3) break;
      let f = days[day];
      forecastHTML += `
        <div>
          <b>${day}</b><br>
          <img src="https://openweathermap.org/img/wn/${f.weather[0].icon}@2x.png" alt="">
          <div>${f.main.temp}°C</div>
          <div>${f.weather[0].description}</div>
        </div>`;
      count++;
    }
    forecastHTML += "</div>";
    forecastEl.innerHTML = forecastHTML;
    forecastEl.classList.remove("hidden");

    // Show thank you message
    setTimeout(() => {
      thankyou.classList.remove("hidden");
    }, 1000);

    // Save city
    localStorage.setItem("lastCity", city);
  } catch (err) {
    errorEl.textContent = "❌ ডাটা পাওয়া যায়নি বা নেটওয়ার্ক সমস্যা";
    console.error(err);
  }
}

searchBtn.addEventListener("click", () => getWeather(cityEl.value.trim()));
cityEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") getWeather(cityEl.value.trim());
});

window.addEventListener("load", () => {
  const last = localStorage.getItem("lastCity");
  if (last) getWeather(last);
});
