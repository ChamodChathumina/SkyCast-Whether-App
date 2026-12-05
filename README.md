# ☀️ SkyCast — Weather Forecast Application

SkyCast is a modern, responsive weather forecasting web application designed to provide real-time weather information through an elegant and intuitive glassmorphism interface.

## 🏷️ Technologies

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)

## 🌐 Live Demo

Coming soon.

## 📖 Project Overview

SkyCast allows users to explore current weather conditions, hourly forecasts, and daily weather predictions for cities around the world.

The application integrates WeatherAPI with a modern frontend and a serverless backend designed to keep API credentials out of the browser.

## ✨ Key Features

- Real-time weather information
- Worldwide city search
- Hourly weather forecasts
- Three-day weather forecasts
- Current location detection using Geolocation API
- Dynamic weather icons
- Humidity, wind speed, UV index and visibility
- Atmospheric pressure information
- Sunrise and sunset information
- Interactive international city cards
- Recent search history
- Celsius and Fahrenheit conversion
- Persistent user preferences using LocalStorage
- Custom toast notifications
- Animated loading indicators
- Responsive desktop, tablet and mobile layouts
- Modern glassmorphism user interface
- Server-side API key management

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Application structure |
| CSS3 | Styling, animations and responsive layouts |
| Bootstrap 5 | Frontend UI utilities |
| Bootstrap Icons | Interface and weather icons |
| JavaScript ES6+ | Application logic and DOM manipulation |
| WeatherAPI | Real-time weather and forecast data |
| LocalStorage | Search history and user preferences |
| Geolocation API | Current location detection |
| Netlify Functions | Serverless backend |
| Git & GitHub | Version control |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[SkyCast Interface]
    B --> C[app.js]
    C --> D[api.js]
    D --> E[Netlify Function]
    E --> F[WeatherAPI]
    G[Environment Variables] --> E
    F --> E
    E --> D
    D --> C
    C --> B
    C <--> H[LocalStorage]
```

## 📁 Project Structure

```text
SkyCast/
├── assets/
│   ├── icons/
│   └── images/
├── css/
│   └── style.css
├── js/
│   ├── api.js
│   └── app.js
├── netlify/
│   └── functions/
│       └── weather.js
├── .gitignore
├── favicon.svg
├── index.html
├── netlify.toml
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git
- WeatherAPI account

### Installation

1. Clone the repository.

2. Open the project directory in VS Code.

3. Install Netlify CLI.

```bash
npm install -g netlify-cli
```

4. Create a `.env` file in the root directory.

```env
WEATHER_API_KEY=YOUR_API_KEY
```

5. Start the local development server.

```bash
netlify dev
```

6. Open the application.

```text
http://localhost:8888
```

## 🔐 API Security

SkyCast uses Netlify serverless functions to communicate with WeatherAPI.

The API key is stored in an environment variable instead of being exposed in client-side JavaScript.

The local `.env` file is excluded from version control using `.gitignore`.

## 📱 Responsive Design

SkyCast is designed to support:

- Desktop computers
- Laptops
- Tablets
- Mobile devices

The interface adapts to different screen sizes using CSS Grid, Flexbox, media queries and responsive typography.

## 📸 Application Preview

![SkyCast Dashboard](assets/images/dashboard-preview.png)

## 🎯 Learning Outcomes

This project demonstrates practical knowledge of:

- REST API integration
- Asynchronous JavaScript
- Fetch API and JSON
- DOM manipulation
- Event handling
- Error handling
- Browser storage
- Responsive web development
- Serverless architecture
- Environment variables
- Git version control

## 🔮 Future Enhancements

- Dynamic weather backgrounds
- Extended weather forecasts
- Interactive weather maps
- Favorite city management
- Severe weather notifications
- Progressive Web App support
- API rate limiting and caching

## 🙏 Acknowledgements

- [WeatherAPI](https://www.weatherapi.com/)
- [Bootstrap](https://getbootstrap.com/)
- [Bootstrap Icons](https://icons.getbootstrap.com/)
- [Google Fonts](https://fonts.google.com/)
- [Netlify](https://www.netlify.com/)

---

**SkyCast v1.0**

*Weather insights, wherever you go.*

Developed as a Software Engineering coursework project.