# Network Visualization — Technical Guide

## Overview

The Network Visualization page provides real-time, neuron-by-neuron visualization of the neural network's internal state during forward propagation. This allows direct observation of how information flows through the network and how each neuron contributes to the final prediction.

## Architecture Visualization

### Layer Structure

**Input Layer (4 neurons)** — Blue
- Neuron 1: Time (t)
- Neuron 2: Initial Velocity (v₀)
- Neuron 3: Launch Angle (θ)
- Neuron 4: Gravity (g)

**Hidden Layer 1 (32 neurons)** — Purple
- Dense layer with ReLU activation
- Learns basis functions for trajectory shapes
- Captures nonlinear combinations of inputs

**Hidden Layer 2 (16 neurons)** — Pink
- Compression layer
- Learns higher-order feature interactions
- Reduces dimensionality before output

**Output Layer (2 neurons)** — Green
- Neuron 1: X position
- Neuron 2: Y position
- Linear activation for continuous outputs

## Visual Encoding

### Neurons

**Color Intensity:**
- Brightness indicates activation magnitude
- Brighter = higher activation value
- Normalized to max activation of 5.0

**Glow Effect:**
- Highly active neurons (>50% of max) show radial glow
- Indicates strong contribution to prediction

**Border:**
- Solid border in layer color
- Distinguishes neurons from connections

### Connections (Weights)

**Color:**
- **Blue:** Positive weights (excitatory connections)
- **Red:** Negative weights (inhibitory connections)

**Thickness:**
- Line width proportional to weight magnitude
- Thicker = stronger connection
- Normalized to max weight of 3.0

**Opacity:**
- Transparency indicates relative weight strength
- More opaque = more influential connection

**Animation:**
- Dashed lines flow from input to output
- Shows signal propagation direction
- Speed constant across all connections

### Subsampling

For large layers (Hidden Layer 1), connections are intelligently subsampled:
- Maximum 200 connections displayed per layer pair
- Ensures visual clarity without overwhelming the display
- Step size calculated dynamically based on layer sizes

## Real-Time Statistics

### Active Neurons
Count of neurons with positive activation (ReLU output > 0)
- Hidden Layer 1 + Hidden Layer 2 only
- Excludes input and output layers
- Typical range: 20-40 neurons

### Max Activation
Maximum absolute activation value across all hidden neurons
- Indicates network confidence
- Higher values = stronger feature detection
- Typical range: 1.0-5.0

### Inference Time
Time taken for single forward pass through network
- Measured in milliseconds
- Includes normalization and denormalization
- Typical: 0.5-2.0 ms on desktop, 1-5 ms on mobile

### Total Parameters
Sum of all weights and biases in network
- Layer 1: 4×32 + 32 = 160 parameters
- Layer 2: 32×16 + 16 = 528 parameters
- Layer 3: 16×2 + 2 = 34 parameters
- **Total: 722 parameters**

## Interactive Controls

### Input Sliders

**Time (t):**
- Range: 0-5 seconds
- Step: 0.05 seconds
- Affects trajectory phase

**Velocity (v₀):**
- Range: 10-50 m/s
- Step: 0.5 m/s
- Scales trajectory magnitude

**Angle (θ):**
- Range: 15-75 degrees
- Step: 1 degree
- Changes trajectory shape

**Gravity (g):**
- Range: 5-15 m/s²
- Step: 0.1 m/s²
- Controls curvature

### Visualization Toggles

**Show Weights:**
- ON: Display all connections between layers
- OFF: Show only neurons (cleaner view for large networks)

**Animate Flow:**
- ON: Dashed lines flow to show signal propagation
- OFF: Static connections (better for screenshots)

## Implementation Details

### Activation Capture

Forward pass manually captures intermediate activations:

```javascript
// Layer 0: Input (normalized)
activations[0] = [t_norm, v0_norm, θ_norm, g_norm]

// Layer 1: Hidden 1 (after ReLU)
activations[1] = ReLU(W1 × activations[0] + b1)

// Layer 2: Hidden 2 (after ReLU)
activations[2] = ReLU(W2 × activations[1] + b2)

// Layer 3: Output (after linear)
activations[3] = W3 × activations[2] + b3
```

### Weight Extraction

Weights extracted once after training:

```javascript
for each layer:
    weightMatrix = layer.getWeights()[0]  // Shape: [in, out]
    biases = layer.getWeights()[1]        // Shape: [out]
```

Stored in memory for visualization — no re-extraction per frame.

### Rendering Pipeline

```
1. Clear canvas
2. For each layer pair:
   a. Subsample connections (if needed)
   b. Draw connections with weight-based styling
3. For each neuron:
   a. Calculate activation intensity
   b. Draw glow (if highly active)
   c. Draw neuron body with color intensity
   d. Draw border
4. Draw layer labels
```

### Performance Optimization

**Canvas rendering:**
- `requestAnimationFrame` for smooth 60fps
- Device pixel ratio scaling for crisp display
- Minimal state changes per frame

**Connection subsampling:**
- Adaptive step size based on layer sizes
- Maintains O(n) rendering complexity
- Prevents canvas overdraw

**Memory management:**
- Weights stored once, not extracted per frame
- TensorFlow.js tensors disposed after extraction
- Activations recomputed only on input change

## Use Cases

### Educational

**Understanding neural networks:**
- See how information propagates through layers
- Observe which neurons activate for different inputs
- Understand weight sign and magnitude effects

**Debugging:**
- Identify dead neurons (always zero activation)
- Detect saturated neurons (always max activation)
- Observe gradient flow issues

### Research

**Feature analysis:**
- Track which hidden neurons respond to specific input patterns
- Identify specialized neurons (e.g., time-sensitive, angle-sensitive)
- Understand learned representations

**Weight analysis:**
- Observe connection patterns between layers
- Identify strong vs weak pathways
- Detect redundant connections

### Demo

**Visual impact:**
- Real-time neural network visualization impresses audiences
- Shows AI "thinking" in action
- Makes black-box model more transparent

## Interpretation Guide

### Neuron Activation Patterns

**Time-sensitive neurons:**
- Activate strongly as time slider increases
- Typically in Hidden Layer 1
- Learn temporal features

**Velocity/angle neurons:**
- Activate based on initial conditions
- Form basis for trajectory shape
- Combined in Hidden Layer 2

**Gravity neurons:**
- Modulate curvature
- Often show negative correlations
- Affect y-output more than x-output

### Connection Weight Patterns

**Input → Hidden 1:**
- Dense connections (all inputs affect all hidden neurons)
- Varied signs (positive and negative)
- Wide range of magnitudes

**Hidden 1 → Hidden 2:**
- Sparser effective connections (many near-zero weights)
- Compression: 32 → 16 neurons
- Feature combination layer

**Hidden 2 → Output:**
- Clear separation: some neurons primarily affect x, others y
- Typically stronger positive connections to x-output
- Mixed signs to y-output (reflects parabolic trajectory)

## Known Limitations

### Visual Scalability

**Large networks:**
- 32-neuron layer shows all neurons but subsamples connections
- >50 neurons per layer would require further optimization
- Consider hierarchical or grouped visualization for larger nets

### Real-time Constraints

**60fps target:**
- Achievable on desktop for this architecture
- May drop to 30fps on low-end mobile
- Animation can be disabled to maintain framerate

### Interpretability

**Distributed representations:**
- Individual neuron meanings not always clear
- Neurons work collectively, not independently
- Weight visualization shows correlation, not causation

## Future Enhancements

### Advanced Visualizations

**Gradient flow:**
- Show backpropagation gradients during training
- Visualize where learning occurs

**Attention heatmaps:**
- Highlight which connections contribute most to prediction
- Dim less relevant pathways

**3D network:**
- WebGL rendering for larger architectures
- Interactive rotation and zoom

### Analysis Tools

**Neuron ablation:**
- Click to disable individual neurons
- Observe effect on output
- Identify critical vs redundant neurons

**Weight perturbation:**
- Adjust individual weights interactively
- See real-time effect on predictions
- Educational tool for understanding weight importance

**Activation histograms:**
- Distribution of activations per layer
- Detect saturation or dead neurons
- Validate ReLU effectiveness

### Export Features

**Screenshot capture:**
- Save current network state as image
- Useful for presentations and papers

**Animation recording:**
- Export video of network dynamics
- Show full inference process

**Weight matrix export:**
- Download weights as JSON/CSV
- Enable external analysis

## Conclusion

The Network Visualization page demystifies the neural network by showing:
1. **What happens** — forward propagation in real-time
2. **Where it happens** — which neurons activate
3. **How strong** — weight magnitudes and activation intensities
4. **Why it works** — connection patterns reveal learned structure

This transparency makes the "black box" more interpretable and aids both learning and debugging.