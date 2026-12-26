// DOM ELEMENTS
const forwBtn = document.getElementById("Forw");
const backwBtn = document.getElementById("Backw");
const leftBtn = document.getElementById("Left");
const rightBtn = document.getElementById("Right");
const emergencyBtn = document.getElementById("Emergency");
const speedVal = document.getElementById("speed-val");
const distVal = document.getElementById("dist-val");
const tempVal = document.getElementById("temp-val");
const statusVal = document.getElementById("status-text");
const batteryVal = document.getElementById("battery");
const resetBtn = document.getElementById("Reset");
const ctrlHelpBtn = document.getElementById("controls-help-btn");
const ctrlModal = document.getElementById("controls-modal");
const closeCtrlBtn = document.getElementById("close-controls-btn");
const backdrop = document.getElementById("backdrop");

//HARDWARE CONSTANTS & ROBOT STATE
const MAX_MOTOR_TEMP = 65; //Celsius
const AMBIENT_TEMP = 24;

let currentSpeed = 0; // m/s 
let targetSpeed = 0;
let totalDistance = 0; // meters
let isEmergencyStopped = false;
let isConnected = false
let motorTemp = AMBIENT_TEMP;
let batteryLevel = 100;

// INITIALIZATION & UI HELPERS

statusVal.textContent = "Disconnected";
batteryVal.textContent = "100";
speedVal.textContent = "0.0";
tempVal.textContent = "24.0 °C / 75.2 °F";
distVal.textContent = "0.0";

function updateDashboard(newStatus) {
    speedVal.textContent = currentSpeed.toFixed(1);
    statusVal.textContent = newStatus;
    distVal.textContent = totalDistance.toFixed(1);
}

//Simulate 2s connection handshake
setTimeout(() => {
    isConnected = true;
    updateDashboard("Connected");
}, 2000);

//CONTROL PANEL EVENT LISTENERS

forwBtn.addEventListener("click", () => {
    if (isConnected && !isEmergencyStopped) {
        targetSpeed = 1.5;
        updateDashboard("Moving Forward");
    }
});

backwBtn.addEventListener("click", () => {
    if (isConnected && !isEmergencyStopped) {
        targetSpeed = -1.0;
        updateDashboard("Reversing");
    }
});

leftBtn.addEventListener("click", () => {
    if (isConnected && !isEmergencyStopped) {
        updateDashboard("Turning Left");
    }
});

rightBtn.addEventListener("click", () => {
    if (isConnected && !isEmergencyStopped) {
        updateDashboard("Turning Right");
    }
});

emergencyBtn.addEventListener("click", () => {
    isEmergencyStopped = true;
    targetSpeed = 0;
    updateDashboard("EMERGENCY STOP");
});

resetBtn.addEventListener("click", () => {
    if (batteryLevel > 0) {
        isEmergencyStopped = false;
        totalDistance = 0;
        updateDashboard("Connected");
    }
});

function closeControlsModal() {
    ctrlModal.hidden = true;
    backdrop.hidden = true;
}

ctrlHelpBtn.addEventListener("click", () => {
    ctrlModal.hidden = false;
    backdrop.hidden = false;
});

closeCtrlBtn.addEventListener("click", () => {
    closeControlsModal();
});

backdrop.addEventListener("click", () => {
    closeControlsModal();
});

//KEYBOARD CONTROLS
document.addEventListener("keydown", (event) => {
    if (event.repeat === true) {
        return;
    }
    let KeyLow = event.key.toLowerCase();
    if (!ctrlModal.hidden) {
        if (KeyLow === "escape") {
            closeControlsModal();
        }
        return;
    }
    if (KeyLow === "escape") {
        isEmergencyStopped = true;
        targetSpeed = 0;
        updateDashboard("EMERGENCY STOP");
    }
    else if (KeyLow === "w" || KeyLow === "arrowup") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped) {
            targetSpeed = 1.5;
            updateDashboard("Moving Forward");
        }
    }
    else if (KeyLow === "s" || KeyLow === "arrowdown") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped) {
            targetSpeed = -1.0;
            updateDashboard("Reversing");
        }
    }
    else if (KeyLow === "a" || KeyLow === "arrowleft") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped) {
            updateDashboard("Turning Left");
        }
    }
    else if (KeyLow === "d" || KeyLow === "arrowright") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped) {
            updateDashboard("Turning Right");
        }
    }
    else if (KeyLow === "r") {
        if (batteryLevel > 0) {
            isEmergencyStopped = false;
            totalDistance = 0;
            updateDashboard("Connected");
        }
    }
});

//MAIN TELEMETRY & PHYSICS LOOP (10Hz)

setInterval(() => {
    // Velocity & Braking Physics
    if (isEmergencyStopped) {
        let eBrake = 0.4; // m/s deceleration per 100ms tick

        if (currentSpeed > 0) {
            currentSpeed -= eBrake;
            if (currentSpeed < 0) {
                currentSpeed = 0;
            }
        }
        else if (currentSpeed < 0) {
            currentSpeed += eBrake;
            if (currentSpeed > 0) {
                currentSpeed = 0;
            }
        }
    }
    else {
        if (currentSpeed < targetSpeed) {
            currentSpeed += 0.1;
            if (currentSpeed > targetSpeed) {

                currentSpeed = targetSpeed;
            }
        }
        else if (currentSpeed > targetSpeed) {
            currentSpeed -= 0.15;
            if (currentSpeed < targetSpeed) {
                currentSpeed = targetSpeed;
            }
        }
    }


    // Odometer & Thermal Simulation
    if (currentSpeed !== 0) {
        totalDistance += Math.abs(currentSpeed) * 0.1;
        distVal.textContent = totalDistance.toFixed(1);
        if (motorTemp < MAX_MOTOR_TEMP) {
            motorTemp += 0.015;
        }
    }
    else if (motorTemp > AMBIENT_TEMP) {
        motorTemp -= 0.008;
    }
    speedVal.textContent = currentSpeed.toFixed(1);

    let tempF = (motorTemp * 9 / 5) + 32;
    tempVal.textContent = `${motorTemp.toFixed(1)} °C / ${tempF.toFixed(1)} °F`;

    //Battery Drain & Low-Battery Failsafe
    if (isConnected) {
        if (currentSpeed !== 0) {
            batteryLevel -= 0.02;
        }
        else {
            batteryLevel -= 0.005;
        }
        if (batteryLevel <= 0) {
            batteryLevel = 0;
            isConnected = false;
            targetSpeed = 0;
            updateDashboard("Low Battery");
        }
        batteryVal.textContent = batteryLevel.toFixed(0);
    }
}, 100); //Runs every 100ms (10Hz Control Loop)