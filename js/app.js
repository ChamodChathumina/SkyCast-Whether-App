const overviewData = [
    {
        title: "Humidity",
        icon: "bi-droplet-half",
        value: "78%",
        description: "High humidity"
    },
    {
        title: "Wind Speed",
        icon: "bi-wind",
        value: "12 km/h",
        description: "North East"
    },
    {
        title: "UV Index",
        icon: "bi-sun",
        value: "4",
        description: "Moderate"
    },
    {
        title: "Visibility",
        icon: "bi-eye",
        value: "10 km",
        description: "Clear visibility"
    },
    {
        title: "Air Pressure",
        icon: "bi-speedometer2",
        value: "1012 hPa",
        description: "Normal"
    },
    {
        title: "Sunrise",
        icon: "bi-sunrise",
        value: "6:05 AM",
        description: "Sunset 6:12 PM"
    }
];
function renderOverview() {
    const container = document.getElementById("overviewContainer");
    container.innerHTML = overviewData.map(item => `
        <div class="glass-card overview-card">
            <div class="overview-header">
                <span>${item.title}</span>
                <i class="bi ${item.icon}"></i>
            </div>
            <h2>${item.value}</h2>
            <p>${item.description}</p>
        </div>
    `).join("");
}
renderOverview();