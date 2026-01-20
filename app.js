 const API_KEY = '16d0dc5b28249cce4fc410889454f276'; // Get free key from openweathermap.org
        const citySearch = document.getElementById('citySearch');
        const cityName = document.getElementById('cityName');
        const condition = document.getElementById('condition');
        const temp = document.getElementById('temp');
        const feelsLike = document.getElementById('feelsLike');

        // Fetch weather data
        async function fetchWeather(city) {
            try {
                // Current weather

        const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=imperial&appid=${API_KEY}`
        );

        const weatherData = await weatherRes.json();

        if (weatherData.cod === 200) {
        updateCurrentWeather(weatherData);
        } else {
        alert("City not found. Please try again.");
        return;
        }

        // 5-day forecast
        const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=imperial&appid=${API_KEY}`
        );
                    const forecastData = await forecastRes.json();
                
                if (forecastData.cod === "200") {
                    updateHourlyForecast(forecastData);
                    updateWeeklyForecast(forecastData);
                }
            } catch (error) {
                console.error('Error fetching weather:', error);
                alert('Error fetching weather data.');
            }
        }

        function updateCurrentWeather(data) {
            cityName.textContent = data.name;
            const desc = data.weather[0].description;
            condition.textContent = desc.charAt(0).toUpperCase() + desc.slice(1);
            temp.textContent = Math.round(data.main.temp);
            feelsLike.textContent = Math.round(data.main.feels_like);

            // Update stats
            document.getElementById('statsGrid').innerHTML = `
                <div class="bg-white/10 rounded-xl p-4">
                    <div class="text-white/70 text-sm mb-2">💧 Humidity</div>
                    <div class="text-2xl font-semibold text-white">${data.main.humidity}%</div>
                </div>
                <div class="bg-white/10 rounded-xl p-4">
                    <div class="text-white/70 text-sm mb-2">💨 Wind</div>
                    <div class="text-2xl font-semibold text-white">${Math.round(data.wind.speed)} mph</div>
                </div>
                <div class="bg-white/10 rounded-xl p-4">
                    <div class="text-white/70 text-sm mb-2">👁️ Visibility</div>
                    <div class="text-2xl font-semibold text-white">${Math.round(data.visibility / 1609)} mi</div>
                </div>
                <div class="bg-white/10 rounded-xl p-4">
                    <div class="text-white/70 text-sm mb-2">🌡️ Pressure</div>
                    <div class="text-2xl font-semibold text-white">${data.main.pressure} mb</div>
                </div>
            `;

            // Update weather icon
            const iconMap = {
                '01d': '☀️', '01n': '🌙',
                '02d': '⛅', '02n': '☁️',
                '03d': '☁️', '03n': '☁️',
                '04d': '☁️', '04n': '☁️',
                '09d': '🌧️', '09n': '🌧️',
                '10d': '🌦️', '10n': '🌧️',
                '11d': '⛈️', '11n': '⛈️',
                '13d': '❄️', '13n': '❄️',
                '50d': '🌫️', '50n': '🌫️'
            };
            document.querySelector('.text-8xl').textContent = iconMap[data.weather[0].icon] || '☀️';
        }

        function updateHourlyForecast(data) {
            const hourlyContainer = document.getElementById('hourlyForecast');
            const next5Hours = data.list.slice(0, 5);

            hourlyContainer.innerHTML = next5Hours.map(item => {
                const time = new Date(item.dt * 1000);
                const hour = time.getHours();
                const timeStr = hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
                
                const iconMap = {
                    '01d': '☀️', '01n': '🌙',
                    '02d': '⛅', '02n': '☁️',
                    '03d': '☁️', '03n': '☁️',
                    '04d': '☁️', '04n': '☁️',
                    '09d': '🌧️', '09n': '🌧️',
                    '10d': '🌦️', '10n': '🌧️',
                    '11d': '⛈️', '11n': '⛈️',
                    '13d': '❄️', '13n': '❄️',
                    '50d': '🌫️', '50n': '🌫️'
                };

                return `
                    <div class="bg-white/10 rounded-xl p-4 min-w-[100px] text-center">
                        <div class="text-white/80 text-sm mb-2">${timeStr}</div>
                        <div class="text-4xl my-2">${iconMap[item.weather[0].icon] || '☀️'}</div>
                        <div class="text-white text-xl font-semibold">${Math.round(item.main.temp)}°</div>
                    </div>
                `;
            }).join('');
        }

        function updateWeeklyForecast(data) {
            const weeklyContainer = document.getElementById('weeklyForecast');
            const dailyData = {};

            // Group by day
            data.list.forEach(item => {
                const date = new Date(item.dt * 1000);
                const day = date.toLocaleDateString('en-US', { weekday: 'long' });
                
                if (!dailyData[day]) {
                    dailyData[day] = { temps: [], icons: [] };
                }
                dailyData[day].temps.push(item.main.temp);
                dailyData[day].icons.push(item.weather[0].icon);
            });

            const iconMap = {
                '01d': '☀️', '01n': '🌙',
                '02d': '⛅', '02n': '☁️',
                '03d': '☁️', '03n': '☁️',
                '04d': '☁️', '04n': '☁️',
                '09d': '🌧️', '09n': '🌧️',
                '10d': '🌦️', '10n': '🌧️',
                '11d': '⛈️', '11n': '⛈️',
                '13d': '❄️', '13n': '❄️',
                '50d': '🌫️', '50n': '🌫️'
            };

            weeklyContainer.innerHTML = Object.entries(dailyData).slice(0, 5).map(([day, data]) => {
                const high = Math.round(Math.max(...data.temps));
                const low = Math.round(Math.min(...data.temps));
                const icon = iconMap[data.icons[0]] || '☀️';

                return `
                    <div class="flex items-center justify-between bg-white/10 rounded-xl p-4">
                        <div class="text-white font-medium w-20">${day}</div>
                        <div class="flex items-center gap-4 flex-1 justify-center">
                            <div class="text-4xl">${icon}</div>
                        </div>
                        <div class="flex gap-4 text-white">
                            <span class="font-semibold">${high}°</span>
                            <span class="text-white/60">${low}°</span>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Search on Enter key
        citySearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const city = e.target.value.trim();
                if (city) {
                    fetchWeather(city);
                }
            }
        });

        // Load default city on page load
        fetchWeather('San Francisco');
