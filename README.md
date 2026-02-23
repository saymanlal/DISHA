# Disha - Neural Dynamics Engine (Enhanced)

An interactive demonstration of how neural networks learn physics through projectile motion simulation.

## 🌟 New Features

### Fixed Issues
✅ **Toggle Switch Now Works**: Physics/Neural mode toggle is now fully functional
✅ **Training Visualization**: Neural network visualization shows live during training
✅ **Better User Experience**: Improved feedback and status indicators

### New Documentation System
📚 **Comprehensive Documentation Page**
- Complete explanation of how neural networks work
- Technical and non-technical explanations
- Interactive model management
- Professional report generation

📄 **Report Generation**
- **Technical Reports**: Professional documentation with equations, metrics, and analysis
- **Simple Summaries**: Easy-to-understand explanations for everyone
- **Combined Reports**: Both formats in one comprehensive document
- Printable and downloadable as HTML files

## 🎯 What is Disha?

Disha demonstrates how AI can learn physics without being explicitly programmed with equations. Instead of coding formulas, the neural network learns projectile motion patterns from 2,000 example trajectories.

## 🚀 Features

### 1. **Dynamics Page** (index.html)
- Visual comparison of physics equations vs neural network predictions
- Real-time trajectory animation with beautiful graphics
- Live training with progress visualization
- Interactive parameter controls (velocity, angle, gravity, time)

### 2. **Network Page** (network.html)
- Visualize the neural network architecture
- See real-time activations flowing through layers
- Hover over connections to see weight values
- Multi-model support with model selection

### 3. **Documentation Page** (docs.html) - NEW!
- **Overview**: What Disha does and why it matters
- **How It Works**: Technical explanation of neural network training
- **Simple Guide**: Non-technical explanation for everyone
- **Trained Models**: View and manage all your trained models
- **Export Reports**: Generate professional documentation

## 📦 Installation

```bash
# Clone or download the files
cd disha-enhanced

# Install dependencies (optional - only for dev server)
npm install

# Run local server
npm run dev
```

Or simply open `index.html` in a modern web browser.

## 🎓 How to Use

### Step 1: Train a Model
1. Go to the **Dynamics** page
2. Adjust parameters (velocity, angle, gravity) if desired
3. Click **"Train New Model"**
4. Watch the neural network learn in real-time
5. After training completes, the toggle switch will activate

### Step 2: Compare Physics vs Neural
1. Toggle between "Physics" and "Neural" modes
2. Observe how well the neural network learned
3. Adjust parameters to test different scenarios

### Step 3: Explore the Network
1. Go to the **Network** page
2. See the network architecture and activations
3. Hover over connections to see weight values
4. Load different trained models

### Step 4: Generate Documentation
1. Go to the **Documentation** page
2. Read about how everything works
3. View your trained models
4. Click **"Generate Technical Report"** for professional documentation
5. Click **"Generate Simple Summary"** for easy-to-understand explanation
6. Download reports as printable HTML files

## 🧠 Understanding the Neural Network

### Architecture: 4 → 32 → 16 → 2

**Input Layer (4 neurons)**
- Time (t)
- Velocity (v)
- Angle (θ)
- Gravity (g)

**Hidden Layers**
- Layer 1: 32 neurons with ReLU activation
- Layer 2: 16 neurons with ReLU activation

**Output Layer (2 neurons)**
- X position
- Y position

**Total: 722 trainable parameters**

## 📊 What the Network Learns

Through training on 2,000 examples, the network discovers:
- Velocity affects range proportionally
- 45° angle provides maximum range (for level ground)
- Gravity creates quadratic downward curve
- Horizontal and vertical motion are independent

## 🔧 Technical Details

- **Framework**: TensorFlow.js 4.11.0
- **Optimizer**: Adam (learning rate: 0.01)
- **Loss Function**: Mean Squared Error (MSE)
- **Training**: 100 epochs, batch size 32, 10% validation split
- **Normalization**: Z-score normalization on inputs and outputs
- **Storage**: Browser LocalStorage for model persistence

## 📱 Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Modern mobile browsers

## 🎨 Key Features Explained

### Live Training Visualization
Watch neurons activate and connections strengthen as the network learns. The visualization shows:
- Real-time neuron activations (brighter = more active)
- Weight connections between layers
- Training progress and loss reduction

### Professional Reports
Generate publication-ready documentation:
- **Technical**: Equations, metrics, architecture details, performance analysis
- **Simple**: Analogies, plain language, visual explanations
- **Printable**: Clean HTML format ready for printing or PDF conversion

### Model Management
- Train multiple models with different configurations
- Compare performance across models
- Export individual model reports
- Persistent storage across sessions

## 🎯 Educational Value

Perfect for:
- Learning how neural networks work
- Understanding backpropagation and training
- Comparing AI predictions with classical physics
- Teaching machine learning concepts
- Demonstrating AI capabilities

## 🚀 Future Enhancements

Potential additions:
- Air resistance modeling
- 3D trajectories
- Multiple projectiles
- Wind effects
- Comparison with other ML algorithms

## 📄 License

Open source for educational purposes.

## 🤝 Contributing

Contributions welcome! This project serves as an educational tool for understanding neural networks and physics simulation.

---

**Made with ❤️ for AI education and physics visualization**
