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
const compass = document.getElementById("compass");
const rover = document.getElementById("rover");

//HARDWARE CONSTANTS & ROBOT STATE
const MAX_MOTOR_TEMP = 65; //Celsius
const AMBIENT_TEMP = 24;
const CAP_DELTA = 0.05;
let isPointerDriving = false;

let currentSpeed = 0; // m/s 
let targetSpeed = 0;
let totalDistance = 0; // meters
let isEmergencyStopped = false;
let thermLock = false;
let isConnected = false;
let motorTemp = AMBIENT_TEMP;
let headingNorth = 0;
let turnRate = 0; // Negative means left, Positive means right.
let batteryLevel = 100;
let floorX = 0;
let floorZ = 0;
let lastFrame = 0;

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

forwBtn.addEventListener("pointerdown", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = true;
        targetSpeed = 3;
        updateDashboard("Moving Forward");
    }
});

forwBtn.addEventListener("pointerup", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        targetSpeed = 0;
        updateDashboard("Connected");
    }
});

forwBtn.addEventListener("pointercancel", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        targetSpeed = 0;
        updateDashboard("Connected");
    }
});

backwBtn.addEventListener("pointerdown", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = true;
        targetSpeed = -2;
        updateDashboard("Reversing");
    }
});

backwBtn.addEventListener("pointerup", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        targetSpeed = 0;
        updateDashboard("Connected");
    }
});

backwBtn.addEventListener("pointercancel", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        targetSpeed = 0;
        updateDashboard("Connected");
    }
});

leftBtn.addEventListener("pointerdown", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = true;
        turnRate = -60;
        updateDashboard("Turning Left");
    }
});

leftBtn.addEventListener("pointerup", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        turnRate = 0;
        updateDashboard("Connected");
    }
});

leftBtn.addEventListener("pointercancel", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        turnRate = 0;
        updateDashboard("Connected");
    }
});

rightBtn.addEventListener("pointerdown", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = true;
        turnRate = 60;
        updateDashboard("Turning Right");
    }
});

rightBtn.addEventListener("pointerup", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        turnRate = 0;
        updateDashboard("Connected");
    }
});

rightBtn.addEventListener("pointercancel", () => {
    if (isConnected && !isEmergencyStopped && !thermLock) {
        isPointerDriving = false;
        turnRate = 0;
        updateDashboard("Connected");
    }
});

emergencyBtn.addEventListener("click", () => {
    isEmergencyStopped = true;
    targetSpeed = 0;
    turnRate = 0;
    updateDashboard("EMERGENCY STOP");
});

resetBtn.addEventListener("click", () => {
    if (batteryLevel > 0 && !thermLock) {
        isEmergencyStopped = false;
        totalDistance = 0;
        floorX = 0;
        floorZ = 0;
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

window.addEventListener("pointerup", () => {
    if (isConnected && !isEmergencyStopped && !thermLock && isPointerDriving) {
        isPointerDriving = false;
        targetSpeed = 0;
        turnRate = 0;
        updateDashboard("Connected");
    }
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
        turnRate = 0;
        updateDashboard("EMERGENCY STOP");
    }
    else if (KeyLow === "w" || KeyLow === "arrowup") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            targetSpeed = 3;
            updateDashboard("Moving Forward");
        }
    }
    else if (KeyLow === "s" || KeyLow === "arrowdown") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            targetSpeed = -2;
            updateDashboard("Reversing");
        }
    }
    else if (KeyLow === "a" || KeyLow === "arrowleft") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            turnRate = -60;
            updateDashboard("Turning Left");
        }
    }
    else if (KeyLow === "d" || KeyLow === "arrowright") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            turnRate = 60;
            updateDashboard("Turning Right");
        }
    }
    else if (KeyLow === "r") {
        if (batteryLevel > 0 && !thermLock) {
            isEmergencyStopped = false;
            totalDistance = 0;
            turnRate = 0;
            floorX = 0;
            floorZ = 0;
            updateDashboard("Connected");
        }
    }
});

document.addEventListener("keyup", (event) => {
    if (event.repeat === true) {
        return;
    }
    let KeyUp = event.key.toLowerCase();
    if (KeyUp === "w" || KeyUp === "arrowup") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            targetSpeed = 0;
            updateDashboard("Connected");
        }
    }
    else if (KeyUp === "s" || KeyUp === "arrowdown") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            targetSpeed = 0;
            updateDashboard("Connected");
        }
    }
    else if (KeyUp === "a" || KeyUp === "arrowleft") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            turnRate = 0;
            updateDashboard("Connected");
        }
    }
    else if (KeyUp === "d" || KeyUp === "arrowright") {
        event.preventDefault();
        if (isConnected && !isEmergencyStopped && !thermLock) {
            turnRate = 0;
            updateDashboard("Connected");
        }
    }
});

// 60FPS ANIMATION LOOP

function animateFrame(timestamp) {
    if (!lastFrame) {
        lastFrame = timestamp;
    }
    else {
        let deltaTime = (timestamp - lastFrame) / 1000; // seconds
        deltaTime = Math.min(deltaTime, CAP_DELTA);
        lastFrame = timestamp;

        //Heading-Rate
        if (isConnected && !isEmergencyStopped && !thermLock) {
            headingNorth += turnRate * deltaTime;
            if (headingNorth >= 360) {
                headingNorth = headingNorth % 360;
            }
            if (headingNorth < 0) {
                headingNorth = headingNorth % 360;
                headingNorth += 360;
            }
        }
        else {
            turnRate = 0;
        }

        let distTraveled = currentSpeed * deltaTime;
        let headingRad = headingNorth * Math.PI / 180;
        floorX += distTraveled * Math.sin(headingRad);
        floorZ -= distTraveled * Math.cos(headingRad);


        compass.textContent = headingNorth.toFixed(1) + "°";

        if (rover) {
            rover.setAttribute("rotation", `${0} ${-headingNorth} ${0}`);
            rover.setAttribute("position", `${floorX} 0.25 ${floorZ}`);
        }
    }
    requestAnimationFrame(animateFrame);
}

requestAnimationFrame(animateFrame);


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
    if (currentSpeed !== 0 || turnRate !== 0) {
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

    if (motorTemp >= MAX_MOTOR_TEMP) {
        thermLock = true;
        targetSpeed = 0;
        updateDashboard("OVERHEATED");
    }

    if (thermLock === true && motorTemp <= AMBIENT_TEMP) {
        thermLock = false;
        if (isConnected && !isEmergencyStopped) {
            updateDashboard("Connected");
        }
    }

    //Battery Drain & Low-Battery Failsafe
    if (isConnected) {
        if (currentSpeed !== 0 || turnRate !== 0) {
            batteryLevel -= 0.02;
        }
        else {
            batteryLevel -= 0.005;
        }
        if (batteryLevel <= 0) {
            batteryLevel = 0;
            isConnected = false;
            targetSpeed = 0;
            turnRate = 0;
            updateDashboard("Low Battery");
        }
        batteryVal.textContent = batteryLevel.toFixed(0);
    }
}, 100); //Runs every 100ms (10Hz Control Loop)