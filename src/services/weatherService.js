import * as Location from 'expo-location';

const WMO_CODES = {
    0: 'sunny', 1: 'sunny', // Clear sky, Mainly clear
    2: 'cloudy', 3: 'cloudy', // Partly cloudy, overcast
    45: 'cloudy', 48: 'cloudy', // Fog
    51: 'rainy', 53: 'rainy', 55: 'rainy', // Drizzle
    61: 'rainy', 63: 'rainy', 65: 'rainy', // Rain
    71: 'cold', 73: 'cold', 75: 'cold', // Snow
    80: 'rainy', 81: 'rainy', 82: 'rainy', // Rain showers
    85: 'cold', 86: 'cold', // Snow showers
    95: 'rainy', 96: 'rainy', 99: 'rainy', // Thunderstorm
};

export const getCurrentWeather = async () => {
    try {
        // Wait 4 seconds to allow location services to initialize/user to enable them
        console.log('Waiting 4 seconds for location services...');
        await new Promise(resolve => setTimeout(resolve, 4000));

        // 1. Get Permission
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            console.log('Permission to access location was denied');
            return null;
        }

        // 2. Check Services (non-blocking - some devices report incorrect status)
        try {
            const serviceEnabled = await Location.hasServicesEnabledAsync();
            if (!serviceEnabled) {
                console.warn('Location services may not be enabled, but will attempt to get location anyway...');
            }
        } catch (serviceCheckError) {
            console.warn('Could not check location service status, continuing anyway...', serviceCheckError);
        }

        // 3. Get Location
        let location;
        try {
            // Try getting current position with a timeout
            console.log('Attempting to get current location...');
            location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
                timeout: 10000, // Increased to 10s timeout
                maximumAge: 60000 // Accept cached location up to 1 minute old
            });
            console.log('Got current location:', location.coords);
        } catch (e) {
            console.log("Could not get current position, trying last known...", e.message);
            try {
                location = await Location.getLastKnownPositionAsync({
                    maxAge: 300000 // Accept location up to 5 minutes old
                });
                if (location) {
                    console.log('Got last known location:', location.coords);
                }
            } catch (lastKnownError) {
                console.error('Could not get last known position:', lastKnownError);
            }
        }

        if (!location) {
            console.log("No location available - please ensure location services are enabled in your device settings");
            return null;
        }

        const { latitude, longitude } = location.coords;
        console.log(`Fetching weather for coordinates: ${latitude}, ${longitude}`);

        // 4. Fetch Weather from Open-Meteo (Free, No Key)
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

            const response = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`,
                { signal: controller.signal }
            );

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`Weather API returned status ${response.status}`);
            }

            const data = await response.json();

            if (!data.current || data.current.temperature_2m === undefined) {
                throw new Error('Invalid weather data received');
            }

            const { weather_code, temperature_2m } = data.current;

            // 5. Determine App Weather Type
            let weatherType = WMO_CODES[weather_code] || 'cloudy'; // Fallback

            // Temperature overrides
            if (weatherType === 'sunny' || weatherType === 'cloudy') {
                if (temperature_2m > 28) {
                    weatherType = 'hot';
                } else if (temperature_2m < 10) {
                    weatherType = 'cold';
                }
            }

            return {
                type: weatherType,
                temperature: Math.round(temperature_2m)
            };
        } catch (fetchError) {
            if (fetchError.name === 'AbortError') {
                console.error('Weather API request timed out');
            } else {
                console.error('Error fetching weather from API:', fetchError.message);
            }
            console.log('Weather detection failed - user can select manually');
            return null;
        }

    } catch (error) {
        console.error("Error fetching weather:", error);
        return null;
    }
};
