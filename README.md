# DISHA ⚙️🧠

## Neural Dynamics Engine

An interactive web application that demonstrates how a neural network can learn classical projectile motion purely from data — without being explicitly programmed with physics equations.

DISHA bridges analytical physics and machine learning by allowing real-time comparison between equation-based motion and learned neural predictions.

---

## Overview

DISHA is a browser-based simulation built with vanilla JavaScript and TensorFlow.js.

Instead of hardcoding motion equations into the model, the neural network is trained on generated trajectory data and learns the underlying dynamics through backpropagation.

This project is designed for:

* Machine learning education
* Physics visualization
* Neural network interpretability
* AI vs analytical model comparison
* Technical demonstration and portfolio showcase

---

## Core Capabilities

### 1. Dynamics Simulation (`index.html`)

* Real-time projectile motion animation
* Adjustable velocity, angle, gravity, and time
* Live neural network training (100 epochs)
* Side-by-side Physics Mode vs Neural Mode
* Loss tracking and validation metrics

You can directly observe how closely the neural model approximates the analytical solution.

---

### 2. Network Visualization (`network.html`)

* Full architecture rendering
* Real-time neuron activation flow
* Interactive weight inspection
* Multi-model loading support
* Layer-by-layer activation behavior

This is not a static diagram. It reflects actual forward-pass values during inference.

---

### 3. Documentation & Model Reports (`docs.html`)

A built-in documentation and reporting engine that includes:

* Technical explanation of the training pipeline
* Non-technical explanation for broader audiences
* Model performance summary
* Automated HTML report generation
* Printable technical documentation
* Persistent trained model listing

Reports can be exported for submission, publishing, or presentation.

---

## Architecture

Neural Network Structure:

```
Input (4) → Dense (32, ReLU) → Dense (16, ReLU) → Output (2)
```

Inputs:

* Time (t)
* Initial Velocity (v)
* Launch Angle (θ)
* Gravity (g)

Outputs:

* X Position
* Y Position

Total Trainable Parameters: 722

Training Configuration:

* Optimizer: Adam
* Learning Rate: 0.01
* Loss Function: Mean Squared Error
* Epochs: 100
* Batch Size: 32
* Validation Split: 10%
* Data Size: 2000 generated trajectories
* Normalization: Z-score standardization

Framework:

* TensorFlow.js 4.x

Model persistence:

* Browser LocalStorage

---

## What the Model Actually Learns

Through data exposure, the network internally approximates:

* Quadratic vertical displacement
* Linear horizontal motion
* Gravity’s downward acceleration
* Optimal launch angle behavior

No physics equations are embedded in the neural path.

The model infers structure from pattern repetition.

---

## Installation

### Option 1 — Quick Start

Open `index.html` directly in a modern browser.

### Option 2 — Development Mode

```bash
npm install
npm run dev
```

---

## Project Structure

```
.
├── index.html          # Main simulation (Dynamics)
├── network.html        # Network visualization
├── docs.html           # Documentation and report engine
├── app.js              # Core training and inference logic
├── network.js          # Network rendering logic
├── docs.js             # Report generation logic
├── styles.css
├── network.css
├── docs.css
├── TECHNICAL.md
├── DEPLOYMENT.md
├── NETWORK_GUIDE.md
├── vercel.json
└── LICENSE
```

---

## Educational Purpose

This project is intentionally transparent.

You can:

* Train the model live
* Inspect architecture behavior
* Compare numerical outputs
* Export structured reports
* Demonstrate learning vs programmed physics

It’s suitable for:

* ML workshops
* Physics lectures
* Hackathon demos
* Portfolio demonstration
* AI explainability discussions

---

## Deployment

Configured for deployment via Vercel (`vercel.json` included).

Static deployment compatible with:

* Vercel
* Netlify
* GitHub Pages
* Any static hosting provider

---

## Limitations

Be realistic:

* No air resistance
* No wind modeling
* 2D motion only
* Limited dataset size
* Not optimized for production inference

This is a controlled educational engine, not a scientific simulator.

---

## Future Improvements

Potential extensions:

* Air resistance modeling
* 3D trajectory space
* Variable mass
* Wind vector input
* Model comparison (MLP vs RNN vs Physics-Informed NN)
* Downloadable PDF reports
* Backend model storage

---

## License

Open-source under the included LICENSE file.

---

## Author

[Sayman Lal](https://github.com/saymanlal)

Built with ❤️ as a demonstration of neural systems learning structured physical behavior through supervised training.
