// ============================================================================
// Disha — Neural Dynamics Engine
// ============================================================================

class NeuralDynamicsEngine {
    constructor() {
        this.model = null;
        this.isTrained = false;
        this.isTraining = false;
        this.neuralModeOnly = false;
        
        // Physics parameters
        this.velocity = 25;
        this.angle = 45;
        this.gravity = 9.81;
        
        // Training data stats for normalization
        this.inputMean = null;
        this.inputStd = null;
        this.outputMean = null;
        this.outputStd = null;
        
        // Animation
        this.animationTime = 0;
        this.animationSpeed = 0.02;
        this.isAnimating = true;
        
        // Canvas contexts
        this.canvas = document.getElementById('trajectoryCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.lossCanvas = document.getElementById('lossCanvas');
        this.lossCtx = this.lossCanvas.getContext('2d');
        
        this.lossHistory = [];
        
        this.initializeUI();
        this.setupCanvas();
        this.animate();
    }
    
    initializeUI() {
        // Sliders
        document.getElementById('velocitySlider').addEventListener('input', (e) => {
            this.velocity = parseFloat(e.target.value);
            document.getElementById('velocityValue').textContent = `${this.velocity.toFixed(1)} m/s`;
            this.resetAnimation();
        });
        
        document.getElementById('angleSlider').addEventListener('input', (e) => {
            this.angle = parseFloat(e.target.value);
            document.getElementById('angleValue').textContent = `${this.angle.toFixed(1)}°`;
            this.resetAnimation();
        });
        
        document.getElementById('gravitySlider').addEventListener('input', (e) => {
            this.gravity = parseFloat(e.target.value);
            document.getElementById('gravityValue').textContent = `${this.gravity.toFixed(2)} m/s²`;
            this.resetAnimation();
        });
        
        // Mode toggle
        document.getElementById('modeToggle').addEventListener('change', (e) => {
            this.neuralModeOnly = e.target.checked;
            document.getElementById('modeText').textContent = 
                this.neuralModeOnly ? 'Neural Mode Only' : 'Physics Mode';
            this.resetAnimation();
        });
        
        // Buttons
        document.getElementById('trainButton').addEventListener('click', () => this.train());
        document.getElementById('resetButton').addEventListener('click', () => this.reset());
        
        // Initial status
        this.updateStatus('untrained');
    }
    
    setupCanvas() {
        const resizeCanvas = () => {
            const rect = this.canvas.getBoundingClientRect();
            this.canvas.width = rect.width * window.devicePixelRatio;
            this.canvas.height = rect.height * window.devicePixelRatio;
            this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
            
            const lossRect = this.lossCanvas.getBoundingClientRect();
            this.lossCanvas.width = lossRect.width * window.devicePixelRatio;
            this.lossCanvas.height = lossRect.height * window.devicePixelRatio;
            this.lossCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
        };
        
        resizeCanvas();
        window.addEventListener('resize', () => {
            resizeCanvas();
            this.drawLossGraph();
        });
    }
    
    // ========================================================================
    // Physics equations - ONLY for ground truth and training data generation
    // ========================================================================
    
    calculatePhysicsTrajectory(t, v0, angle, g) {
        const rad = angle * Math.PI / 180;
        const vx = v0 * Math.cos(rad);
        const vy = v0 * Math.sin(rad);
        
        const x = vx * t;
        const y = vy * t - 0.5 * g * t * t;
        
        return { x, y };
    }
    
    // ========================================================================
    // Training data generation
    // ========================================================================
    
    generateTrainingData() {
        const samples = [];
        const numSamples = 2000;
        
        // Sample ranges
        const velocityRange = [10, 50];
        const angleRange = [15, 75];
        const gravityRange = [5, 15];
        const timeRange = [0, 5];
        
        for (let i = 0; i < numSamples; i++) {
            const v0 = velocityRange[0] + Math.random() * (velocityRange[1] - velocityRange[0]);
            const angle = angleRange[0] + Math.random() * (angleRange[1] - angleRange[0]);
            const g = gravityRange[0] + Math.random() * (gravityRange[1] - gravityRange[0]);
            const t = timeRange[0] + Math.random() * (timeRange[1] - timeRange[0]);
            
            const pos = this.calculatePhysicsTrajectory(t, v0, angle, g);
            
            // Only include points above ground
            if (pos.y >= 0) {
                samples.push({
                    input: [t, v0, angle, g],
                    output: [pos.x, pos.y]
                });
            }
        }
        
        return samples;
    }
    
    // ========================================================================
    // Neural network
    // ========================================================================
    
    createModel() {
        const model = tf.sequential({
            layers: [
                tf.layers.dense({ inputShape: [4], units: 32, activation: 'relu' }),
                tf.layers.dense({ units: 16, activation: 'relu' }),
                tf.layers.dense({ units: 2, activation: 'linear' })
            ]
        });
        
        model.compile({
            optimizer: tf.train.adam(0.01),
            loss: 'meanSquaredError',
            metrics: ['mae']
        });
        
        return model;
    }
    
    normalizeData(data, mean, std) {
        return tf.tidy(() => {
            if (mean === null || std === null) {
                mean = data.mean(0);
                std = data.std(0).add(1e-7); // Prevent division by zero
                return { normalized: data.sub(mean).div(std), mean, std };
            } else {
                return { normalized: data.sub(mean).div(std), mean, std };
            }
        });
    }
    
    async train() {
        if (this.isTraining) return;
        
        this.isTraining = true;
        this.updateStatus('training');
        document.getElementById('trainButton').disabled = true;
        document.getElementById('trainingSection').style.display = 'block';
        this.lossHistory = [];
        
        try {
            // Generate training data
            const trainingData = this.generateTrainingData();
            document.getElementById('sampleCount').textContent = trainingData.length;
            
            // Prepare tensors
            const inputs = tf.tensor2d(trainingData.map(s => s.input));
            const outputs = tf.tensor2d(trainingData.map(s => s.output));
            
            // Normalize
            const { normalized: normalizedInputs, mean: inMean, std: inStd } = 
                this.normalizeData(inputs, null, null);
            const { normalized: normalizedOutputs, mean: outMean, std: outStd } = 
                this.normalizeData(outputs, null, null);
            
            this.inputMean = inMean;
            this.inputStd = inStd;
            this.outputMean = outMean;
            this.outputStd = outStd;
            
            // Create and train model
            if (this.model) {
                this.model.dispose();
            }
            this.model = this.createModel();
            
            const epochs = 100;
            const batchSize = 32;
            
            await this.model.fit(normalizedInputs, normalizedOutputs, {
                epochs,
                batchSize,
                shuffle: true,
                validationSplit: 0.1,
                callbacks: {
                    onEpochEnd: (epoch, logs) => {
                        const progress = ((epoch + 1) / epochs * 100).toFixed(0);
                        document.getElementById('trainingProgress').textContent = `${progress}%`;
                        document.getElementById('progressFill').style.width = `${progress}%`;
                        
                        this.lossHistory.push(logs.loss);
                        this.drawLossGraph();
                    }
                }
            });
            
            // Cleanup
            inputs.dispose();
            outputs.dispose();
            normalizedInputs.dispose();
            normalizedOutputs.dispose();
            
            this.isTrained = true;
            this.updateStatus('trained');
            
            const finalLoss = this.lossHistory[this.lossHistory.length - 1];
            document.getElementById('finalLoss').textContent = finalLoss.toExponential(2);
            
        } catch (error) {
            console.error('Training failed:', error);
            alert('Training failed. Check console for details.');
            this.updateStatus('untrained');
        } finally {
            this.isTraining = false;
            document.getElementById('trainButton').disabled = false;
        }
    }
    
    // ========================================================================
    // Neural prediction
    // ========================================================================
    
    predictWithNeural(t, v0, angle, g) {
        if (!this.model || !this.isTrained) return null;
        
        return tf.tidy(() => {
            const input = tf.tensor2d([[t, v0, angle, g]]);
            const normalizedInput = input.sub(this.inputMean).div(this.inputStd);
            const normalizedOutput = this.model.predict(normalizedInput);
            const output = normalizedOutput.mul(this.outputStd).add(this.outputMean);
            const [x, y] = output.dataSync();
            return { x, y };
        });
    }
    
    // ========================================================================
    // Visualization
    // ========================================================================
    
    drawLossGraph() {
        if (this.lossHistory.length === 0) return;
        
        const rect = this.lossCanvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        
        this.lossCtx.clearRect(0, 0, width, height);
        
        const maxLoss = Math.max(...this.lossHistory);
        const minLoss = Math.min(...this.lossHistory);
        const range = maxLoss - minLoss || 1;
        
        this.lossCtx.strokeStyle = '#3b82f6';
        this.lossCtx.lineWidth = 2;
        this.lossCtx.beginPath();
        
        this.lossHistory.forEach((loss, i) => {
            const x = (i / (this.lossHistory.length - 1)) * width;
            const y = height - ((loss - minLoss) / range) * height * 0.9;
            
            if (i === 0) {
                this.lossCtx.moveTo(x, y);
            } else {
                this.lossCtx.lineTo(x, y);
            }
        });
        
        this.lossCtx.stroke();
    }
    
    drawTrajectory() {
        const rect = this.canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        
        this.ctx.clearRect(0, 0, width, height);
        
        // Draw ground
        this.ctx.strokeStyle = '#2d3748';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, height * 0.85);
        this.ctx.lineTo(width, height * 0.85);
        this.ctx.stroke();
        
        // Calculate max range for scaling
        const maxTime = 2 * this.velocity * Math.sin(this.angle * Math.PI / 180) / this.gravity;
        const maxRange = this.velocity * Math.cos(this.angle * Math.PI / 180) * maxTime;
        const maxHeight = (this.velocity * Math.sin(this.angle * Math.PI / 180)) ** 2 / (2 * this.gravity);
        
        const scaleX = (width * 0.9) / maxRange;
        const scaleY = (height * 0.7) / maxHeight;
        const scale = Math.min(scaleX, scaleY);
        
        const offsetX = width * 0.05;
        const offsetY = height * 0.85;
        
        const toCanvasX = (x) => offsetX + x * scale;
        const toCanvasY = (y) => offsetY - y * scale;
        
        const numPoints = 100;
        const dt = maxTime / numPoints;
        
        // Draw physics ground truth (if in physics mode)
        if (!this.neuralModeOnly) {
            this.ctx.strokeStyle = '#3b82f6';
            this.ctx.lineWidth = 3;
            this.ctx.setLineDash([]);
            this.ctx.beginPath();
            
            for (let i = 0; i <= numPoints; i++) {
                const t = i * dt;
                const pos = this.calculatePhysicsTrajectory(t, this.velocity, this.angle, this.gravity);
                
                if (pos.y < 0) break;
                
                const canvasX = toCanvasX(pos.x);
                const canvasY = toCanvasY(pos.y);
                
                if (i === 0) {
                    this.ctx.moveTo(canvasX, canvasY);
                } else {
                    this.ctx.lineTo(canvasX, canvasY);
                }
            }
            
            this.ctx.stroke();
        }
        
        // Draw neural prediction
        if (this.isTrained) {
            this.ctx.strokeStyle = '#10b981';
            this.ctx.lineWidth = 3;
            this.ctx.setLineDash(this.neuralModeOnly ? [] : [5, 5]);
            this.ctx.beginPath();
            
            let firstPoint = true;
            for (let i = 0; i <= numPoints; i++) {
                const t = i * dt;
                const pos = this.predictWithNeural(t, this.velocity, this.angle, this.gravity);
                
                if (!pos || pos.y < 0) break;
                
                const canvasX = toCanvasX(pos.x);
                const canvasY = toCanvasY(pos.y);
                
                if (firstPoint) {
                    this.ctx.moveTo(canvasX, canvasY);
                    firstPoint = false;
                } else {
                    this.ctx.lineTo(canvasX, canvasY);
                }
            }
            
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        // Draw current position marker
        const currentPos = this.neuralModeOnly && this.isTrained
            ? this.predictWithNeural(this.animationTime, this.velocity, this.angle, this.gravity)
            : this.calculatePhysicsTrajectory(this.animationTime, this.velocity, this.angle, this.gravity);
        
        if (currentPos && currentPos.y >= 0) {
            const markerX = toCanvasX(currentPos.x);
            const markerY = toCanvasY(currentPos.y);
            
            this.ctx.fillStyle = this.neuralModeOnly ? '#10b981' : '#3b82f6';
            this.ctx.beginPath();
            this.ctx.arc(markerX, markerY, 6, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Draw error visualization in physics mode
            if (!this.neuralModeOnly && this.isTrained) {
                const neuralPos = this.predictWithNeural(this.animationTime, this.velocity, this.angle, this.gravity);
                if (neuralPos && neuralPos.y >= 0) {
                    const neuralX = toCanvasX(neuralPos.x);
                    const neuralY = toCanvasY(neuralPos.y);
                    
                    this.ctx.strokeStyle = '#ef4444';
                    this.ctx.lineWidth = 1;
                    this.ctx.setLineDash([2, 2]);
                    this.ctx.beginPath();
                    this.ctx.moveTo(markerX, markerY);
                    this.ctx.lineTo(neuralX, neuralY);
                    this.ctx.stroke();
                    this.ctx.setLineDash([]);
                }
            }
        }
    }
    
    animate() {
        if (this.isAnimating) {
            this.drawTrajectory();
            
            const maxTime = 2 * this.velocity * Math.sin(this.angle * Math.PI / 180) / this.gravity;
            this.animationTime += this.animationSpeed;
            
            if (this.animationTime > maxTime) {
                this.animationTime = 0;
            }
        }
        
        requestAnimationFrame(() => this.animate());
    }
    
    resetAnimation() {
        this.animationTime = 0;
    }
    
    updateStatus(status) {
        const statusDot = document.getElementById('statusDot');
        const statusText = document.getElementById('statusText');
        
        statusDot.className = 'status-dot';
        
        if (status === 'trained') {
            statusDot.classList.add('trained');
            statusText.textContent = 'Trained';
        } else if (status === 'training') {
            statusDot.classList.add('training');
            statusText.textContent = 'Training...';
        } else {
            statusText.textContent = 'Untrained';
        }
    }
    
    reset() {
        if (this.model) {
            this.model.dispose();
            this.model = null;
        }
        
        if (this.inputMean) this.inputMean.dispose();
        if (this.inputStd) this.inputStd.dispose();
        if (this.outputMean) this.outputMean.dispose();
        if (this.outputStd) this.outputStd.dispose();
        
        this.inputMean = null;
        this.inputStd = null;
        this.outputMean = null;
        this.outputStd = null;
        
        this.isTrained = false;
        this.lossHistory = [];
        this.updateStatus('untrained');
        
        document.getElementById('trainingSection').style.display = 'none';
        document.getElementById('finalLoss').textContent = '—';
        document.getElementById('sampleCount').textContent = '0';
        
        this.resetAnimation();
    }
}

// Initialize app
let engine;
window.addEventListener('DOMContentLoaded', () => {
    engine = new NeuralDynamicsEngine();
});