
const driverContainer = document.getElementById("driver-container");
const connectionStatus = document.getElementById("connection-status");
const leaderboard = document.getElementById("leaderboard");

const circuitPath = document.getElementById("circuit-path");

const carLabels = {
    VER: document.getElementById("VER-label"),
    NOR: document.getElementById("NOR-label"),
    LEC: document.getElementById("LEC-label")
};

const carMarkers = {
    VER: document.getElementById("VER-marker"),
    NOR: document.getElementById("NOR-marker"),
    LEC: document.getElementById("LEC-marker")
};

// Store animation information for each car
const carAnimation = {};

// Receive new positions from Python

function updateCars(drivers) {
    const trackLength = circuitPath.getTotalLength();
    const now = performance.now();

    drivers.forEach(function(driver) {
        const targetDistance = driver.progress * trackLength;

        // Initialize the car
        if (!carAnimation[driver.driver]) {
            carAnimation[driver.driver] = {
                startDistance: targetDistance,
                endDistance: targetDistance,
                startTime: now
            };

            return;
        }

        const car = carAnimation[driver.driver];

        // Find where the car currently is
        const elapsed = Math.min(
            (now - car.startTime) / 1000,
            1
        );

        const currentDistance =
            car.startDistance +
            (car.endDistance - car.startDistance) * elapsed;

        // Animate toward the new position
        car.startDistance = currentDistance;
        car.endDistance = targetDistance;
        car.startTime = now;
    });
}


// Continuously animate cars between Python updates
function smoothCars() {
    const now = performance.now();
    const trackLength = circuitPath.getTotalLength();

    Object.keys(carAnimation).forEach(function(driver) {
        const car = carAnimation[driver];

        const elapsed = Math.min(
            (now - car.startTime) / 1000,
            1
        );

        const distance =
            car.startDistance +
            (car.endDistance - car.startDistance) * elapsed;

        // Wrap the position around the circuit
        const wrappedDistance =
            ((distance % trackLength) + trackLength) % trackLength;

        const point = circuitPath.getPointAtLength(
            wrappedDistance
        );

        carMarkers[driver].setAttribute("cx", point.x);
        carMarkers[driver].setAttribute("cy", point.y);

        carLabels[driver].setAttribute("x", point.x + 14);
        carLabels[driver].setAttribute("y", point.y - 14);
    });

    requestAnimationFrame(smoothCars);
}

// Start animation loop
requestAnimationFrame(smoothCars);

// Establish WebSocket connection
const socket = new WebSocket("ws://127.0.0.1:8000/ws/live");

// Connection established
socket.onopen = function() {
    connectionStatus.textContent = "CONNECTED";
    connectionStatus.style.color = "#00ff88";
};

// Receive live data
socket.onmessage = function(event) {
    const data = JSON.parse(event.data);

    // Update circuit positions
    updateCars(data.drivers);

    // Update leaderboard
    leaderboard.innerHTML = "";

    const sortedDrivers = [...data.drivers].sort(
        (a, b) => a.position - b.position
    );

    sortedDrivers.forEach(function(driver) {
        const row = document.createElement("div");
        row.className = "leaderboard-row";

        row.innerHTML = `
            <span class="leaderboard-position">
                P${driver.position}
            </span>

            <span class="leaderboard-driver">
                ${driver.driver}
            </span>

            <span>
                ${driver.speed_kph} KM/H
            </span>
        `;

        leaderboard.appendChild(row);
    });

    // Update driver telemetry cards
    driverContainer.innerHTML = "";

    data.drivers.forEach(function(driver) {
        const card = document.createElement("div");
        card.className = "driver-card";

        card.innerHTML = `
            <div class="driver-position">
                POSITION ${driver.position}
            </div>

            <div class="driver-name">
                ${driver.driver}
            </div>

            <div class="driver-speed">
                ${driver.speed_kph} <span>KM/H</span>
            </div>

            <div class="telemetry">
                <div class="telemetry-item">
                    <span>THROTTLE</span>
                    <strong>${driver.throttle}%</strong>
                </div>

                <div class="telemetry-item">
                    <span>BRAKE</span>
                    <strong>${driver.brake ? "ON" : "OFF"}</strong>
                </div>

                <div class="telemetry-item">
                    <span>GEAR</span>
                    <strong>${driver.gear}</strong>
                </div>

                <div class="telemetry-item">
                    <span>RPM</span>
                    <strong>${driver.rpm.toLocaleString()}</strong>
                </div>
            </div>
        `;

        driverContainer.appendChild(card);
    });
};

// Connection closed
socket.onclose = function() {
    connectionStatus.textContent = "DISCONNECTED";
    connectionStatus.style.color = "#ff4444";
};

// Connection error
socket.onerror = function() {
    connectionStatus.textContent = "CONNECTION ERROR";
    connectionStatus.style.color = "#ff4444";
};
