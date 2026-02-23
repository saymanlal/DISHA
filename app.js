// Disha — Neural Dynamics Engine (Enhanced with Fixed Toggle & Better Training Viz)

class NeuralDynamicsEngine {
    constructor() {
        this.model = null;
        this.isTrained = false;
        this.isTraining = false;
        this.neuralMode = false;
        
        this.time = 1.0;
        this.velocity = 25;
        this.angle = 45;
        this.gravity = 9.81;
        
        this.stats = null;
        this.modelId = null;
        
        this.animationTime = 0;
        this.animationSpeed = 0.015;
        this.trailPositions = [];
        
        // Cannon animation state
        this.cannonRecoil = 0;
        this.cannonSmoke = [];
        
        this.canvas = document.getElementById('trajectoryCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.lossCanvas = document.getElementById('lossCanvas');
        this.lossCtx = this.lossCanvas.getContext('2d');
        this.neuralVizCanvas = document.getElementById('neuralVizCanvas');
        this.neuralVizCtx = this.neuralVizCanvas.getContext('2d');
        
        this.lossHistory = [];
        this.trainingVizPhase = 0;
        this.trainingVizActive = false;
        this.currentActivations = [];
        this.trainingData = null; // Store training metadata
        
        this.init();
        this.setupCanvas();
        this.loadModel();
        this.animate();
    }
    
    init() {
        document.getElementById('timeSlider').oninput = (e) => {
            this.time = parseFloat(e.target.value);
            document.getElementById('timeValue').textContent = `${this.time.toFixed(1)} s`;
            this.resetAnim();
        };
        
        document.getElementById('velocitySlider').oninput = (e) => {
            this.velocity = parseFloat(e.target.value);
            document.getElementById('velocityValue').textContent = `${this.velocity.toFixed(0)} m/s`;
            this.resetAnim();
        };
        
        document.getElementById('angleSlider').oninput = (e) => {
            this.angle = parseFloat(e.target.value);
            document.getElementById('angleValue').textContent = `${this.angle.toFixed(0)}°`;
            this.resetAnim();
        };
        
        document.getElementById('gravitySlider').oninput = (e) => {
            this.gravity = parseFloat(e.target.value);
            document.getElementById('gravityValue').textContent = `${this.gravity.toFixed(1)} m/s²`;
            this.resetAnim();
        };
        
        document.getElementById('modeToggle').onchange = (e) => {
            this.neuralMode = e.target.checked;
            document.getElementById('modeText').textContent = this.neuralMode ? 'Neural' : 'Physics';
            this.resetAnim();
        };
        
        document.getElementById('trainButton').onclick = () => this.train();
        document.getElementById('resetButton').onclick = () => this.reset();
        
        this.updateStatus('untrained');
    }
    
    setupCanvas() {
        const resize = () => {
            let rect = this.canvas.getBoundingClientRect();
            this.canvas.width = rect.width * devicePixelRatio;
            this.canvas.height = rect.height * devicePixelRatio;
            this.ctx.scale(devicePixelRatio, devicePixelRatio);
            
            rect = this.lossCanvas.getBoundingClientRect();
            this.lossCanvas.width = rect.width * devicePixelRatio;
            this.lossCanvas.height = rect.height * devicePixelRatio;
            this.lossCtx.scale(devicePixelRatio, devicePixelRatio);
            
            rect = this.neuralVizCanvas.getBoundingClientRect();
            this.neuralVizCanvas.width = rect.width * devicePixelRatio;
            this.neuralVizCanvas.height = rect.height * devicePixelRatio;
            this.neuralVizCtx.scale(devicePixelRatio, devicePixelRatio);
        };
        
        resize();
        window.onresize = resize;
    }
    
    physics(t, v, a, g) {
        const rad = a * Math.PI / 180;
        return {
            x: v * Math.cos(rad) * t,
            y: v * Math.sin(rad) * t - 0.5 * g * t * t
        };
    }
    
    generateData() {
        const data = [];
        for (let i = 0; i < 2000; i++) {
            const v = 10 + Math.random() * 40;
            const a = 15 + Math.random() * 60;
            const g = 5 + Math.random() * 10;
            const t = Math.random() * 5;
            
            const p = this.physics(t, v, a, g);
            if (p.y >= 0) {
                data.push({ x: [t, v, a, g], y: [p.x, p.y] });
            }
        }
        return data;
    }
    
    async train() {
        if (this.isTraining) return;
        
        this.isTraining = true;
        this.trainingVizActive = true;
        this.updateStatus('training');
        document.getElementById('trainButton').disabled = true;
        document.getElementById('modeToggle').disabled = true;
        document.getElementById('trainingSection').classList.add('active');
        this.lossHistory = [];
        
        const startTime = Date.now();
        
        try {
            const data = this.generateData();
            document.getElementById('sampleCount').textContent = data.length;
            
            const xs = tf.tensor2d(data.map(d => d.x));
            const ys = tf.tensor2d(data.map(d => d.y));
            
            const xMoments = tf.moments(xs, 0);
            const yMoments = tf.moments(ys, 0);
            
            const xMean = await xs.mean(0).array();
            const xVariance = await xMoments.variance.array();
            const xStd = xVariance.map(v => Math.sqrt(v + 1e-7));
            
            const yMean = await ys.mean(0).array();
            const yVariance = await yMoments.variance.array();
            const yStd = yVariance.map(v => Math.sqrt(v + 1e-7));
            
            xMoments.variance.dispose();
            xMoments.mean.dispose();
            yMoments.variance.dispose();
            yMoments.mean.dispose();
            
            this.stats = { xMean, xStd, yMean, yStd };
            
            const xNorm = xs.sub(xMean).div(xStd);
            const yNorm = ys.sub(yMean).div(yStd);
            
            xs.dispose();
            ys.dispose();
            
            if (this.model) this.model.dispose();
            
            this.model = tf.sequential({
                layers: [
                    tf.layers.dense({ inputShape: [4], units: 32, activation: 'relu' }),
                    tf.layers.dense({ units: 16, activation: 'relu' }),
                    tf.layers.dense({ units: 2 })
                ]
            });
            
            this.model.compile({
                optimizer: tf.train.adam(0.01),
                loss: 'meanSquaredError'
            });
            
            const epochLosses = [];
            
            await this.model.fit(xNorm, yNorm, {
                epochs: 100,
                batchSize: 32,
                shuffle: true,
                validationSplit: 0.1,
                verbose: 0,
                callbacks: {
                    onEpochEnd: async (epoch, logs) => {
                        const pct = ((epoch + 1) * 100 / 100).toFixed(0);
                        document.getElementById('trainingProgress').textContent = `${pct}%`;
                        document.getElementById('progressFill').style.width = `${pct}%`;
                        document.getElementById('epochCount').textContent = `${epoch + 1}/100`;
                        this.lossHistory.push(logs.loss);
                        epochLosses.push({ epoch: epoch + 1, loss: logs.loss, valLoss: logs.val_loss });
                        
                        if ((epoch + 1) % 5 === 0) {
                            await this.updateTrainingViz();
                        }
                        
                        this.drawLoss();
                    }
                }
            });
            
            xNorm.dispose();
            yNorm.dispose();
            
            this.isTrained = true;
            this.trainingVizActive = false;
            this.updateStatus('trained');
            
            const finalLoss = this.lossHistory[this.lossHistory.length - 1];
            document.getElementById('finalLoss').textContent = finalLoss.toExponential(2);
            
            // Enable toggle now
            document.getElementById('modeToggle').disabled = false;
            
            // Store training metadata
            const trainingTime = ((Date.now() - startTime) / 1000).toFixed(2);
            this.trainingData = {
                timestamp: Date.now(),
                samples: data.length,
                epochs: 100,
                finalLoss: finalLoss,
                trainingTime: trainingTime,
                architecture: '4→32→16→2',
                optimizer: 'Adam (lr=0.01)',
                lossFunction: 'Mean Squared Error',
                epochLosses: epochLosses,
                stats: this.stats
            };
            
            await this.saveModel();
            
        } catch (err) {
            console.error('Training error:', err);
            alert('Training failed: ' + err.message);
            this.updateStatus('untrained');
            document.getElementById('modeToggle').disabled = true;
        } finally {
            this.isTraining = false;
            this.trainingVizActive = false;
            document.getElementById('trainButton').disabled = false;
        }
    }
    
    async updateTrainingViz() {
        if (!this.model) return;
        
        try {
            const result = tf.tidy(() => {
                const input = tf.tensor2d([[this.time, this.velocity, this.angle, this.gravity]]);
                const norm = input.sub(this.stats.xMean).div(this.stats.xStd);
                
                const activations = [norm.arraySync()[0]];
                
                let curr = norm;
                for (let i = 0; i < this.model.layers.length; i++) {
                    curr = this.model.layers[i].apply(curr);
                    activations.push(curr.arraySync()[0]);
                }
                
                return activations;
            });
            
            this.currentActivations = result;
        } catch (err) {
            console.error('Viz update error:', err);
        }
    }
    
    async saveModel() {
        try {
            const timestamp = Date.now();
            this.modelId = `disha-model-${timestamp}`;
            
            await this.model.save(`localstorage://${this.modelId}`);
            
            const modelsList = JSON.parse(localStorage.getItem('disha-models-list') || '[]');
            modelsList.push({
                id: this.modelId,
                timestamp,
                stats: this.stats,
                loss: this.lossHistory[this.lossHistory.length - 1],
                samples: 2000,
                trainingData: this.trainingData
            });
            localStorage.setItem('disha-models-list', JSON.stringify(modelsList));
            
            console.log('Model saved:', this.modelId);
        } catch (err) {
            console.error('Failed to save model:', err);
        }
    }
    
    async loadModel() {
        try {
            const modelsList = JSON.parse(localStorage.getItem('disha-models-list') || '[]');
            if (modelsList.length > 0) {
                const latest = modelsList[modelsList.length - 1];
                this.model = await tf.loadLayersModel(`localstorage://${latest.id}`);
                this.stats = latest.stats;
                this.modelId = latest.id;
                this.isTrained = true;
                this.trainingData = latest.trainingData || null;
                this.updateStatus('trained');
                document.getElementById('modeToggle').disabled = false;
                document.getElementById('finalLoss').textContent = latest.loss.toExponential(2);
                document.getElementById('sampleCount').textContent = latest.samples;
                console.log('Model loaded:', latest.id);
            }
        } catch (err) {
            console.error('Failed to load model:', err);
        }
    }
    
    predict(t, v, a, g) {
        if (!this.model || !this.isTrained || !this.stats) return null;
        
        return tf.tidy(() => {
            const input = tf.tensor2d([[t, v, a, g]]);
            const norm = input.sub(this.stats.xMean).div(this.stats.xStd);
            const pred = this.model.predict(norm);
            const denorm = pred.mul(this.stats.yStd).add(this.stats.yMean);
            const [x, y] = denorm.dataSync();
            return { x, y };
        });
    }
    
    drawLoss() {
        if (!this.lossHistory.length) return;
        
        const rect = this.lossCanvas.getBoundingClientRect();
        const w = rect.width;
        const h = rect.height;
        
        this.lossCtx.clearRect(0, 0, w, h);
        this.lossCtx.fillStyle = '#0a0e1a';
        this.lossCtx.fillRect(0, 0, w, h);
        
        const max = Math.max(...this.lossHistory);
        const min = Math.min(...this.lossHistory);
        const range = max - min || 1;
        
        const gradient = this.lossCtx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, 'rgba(59,130,246,0.4)');
        gradient.addColorStop(1, 'rgba(59,130,246,0.05)');
        
        this.lossCtx.fillStyle = gradient;
        this.lossCtx.beginPath();
        this.lossCtx.moveTo(0, h);
        
        this.lossHistory.forEach((loss, i) => {
            const x = (i / Math.max(this.lossHistory.length - 1, 1)) * w;
            const y = h - ((loss - min) / range) * h * 0.85 - h * 0.075;
            this.lossCtx.lineTo(x, y);
        });
        
        this.lossCtx.lineTo(w, h);
        this.lossCtx.closePath();
        this.lossCtx.fill();
        
        this.lossCtx.strokeStyle = '#3b82f6';
        this.lossCtx.lineWidth = 2.5;
        this.lossCtx.shadowBlur = 8;
        this.lossCtx.shadowColor = 'rgba(59,130,246,0.5)';
        this.lossCtx.beginPath();
        
        this.lossHistory.forEach((loss, i) => {
            const x = (i / Math.max(this.lossHistory.length - 1, 1)) * w;
            const y = h - ((loss - min) / range) * h * 0.85 - h * 0.075;
            i === 0 ? this.lossCtx.moveTo(x, y) : this.lossCtx.lineTo(x, y);
        });
        
        this.lossCtx.stroke();
        this.lossCtx.shadowBlur = 0;
        
        this.lossCtx.fillStyle = '#9ca3af';
        this.lossCtx.font = '9px sans-serif';
        this.lossCtx.textAlign = 'left';
        this.lossCtx.fillText(`Loss: ${min.toExponential(2)}`, 5, h - 5);
        this.lossCtx.textAlign = 'right';
        this.lossCtx.fillText(`Epoch ${this.lossHistory.length}`, w - 5, h - 5);
    }
    
    drawTrainingViz() {
        const rect = this.neuralVizCanvas.getBoundingClientRect();
        const w = rect.width;
        const h = rect.height;
        
        this.neuralVizCtx.clearRect(0, 0, w, h);
        
        const bg = this.neuralVizCtx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0a0e1a');
        bg.addColorStop(1, '#1a2033');
        this.neuralVizCtx.fillStyle = bg;
        this.neuralVizCtx.fillRect(0, 0, w, h);
        
        if (!this.trainingVizActive && this.currentActivations.length === 0) {
            // Show informative text when not training
            this.neuralVizCtx.fillStyle = '#9ca3af';
            this.neuralVizCtx.font = '11px sans-serif';
            this.neuralVizCtx.textAlign = 'center';
            this.neuralVizCtx.fillText('Neural network visualization', w / 2, h / 2 - 10);
            this.neuralVizCtx.font = '9px sans-serif';
            this.neuralVizCtx.fillText('Click "Train New Model" to see live training', w / 2, h / 2 + 10);
            return;
        }
        
        const layers = [4, 32, 16, 2];
        const colors = ['#3b82f6', '#a855f7', '#ec4899', '#10b981'];
        
        const spacing = w / (layers.length + 1);
        const nodeRadius = 4;
        
        const positions = [];
        for (let l = 0; l < layers.length; l++) {
            const layerPos = [];
            const n = layers[l];
            const displayN = Math.min(n, l === 1 ? 10 : l === 2 ? 8 : n);
            const x = spacing * (l + 1);
            
            const totalH = Math.min(h * 0.8, displayN * 14);
            const space = totalH / (displayN + 1);
            const startY = (h - totalH) / 2;
            
            for (let i = 0; i < displayN; i++) {
                layerPos.push({ 
                    x, 
                    y: startY + space * (i + 1),
                    index: Math.floor(i * n / displayN)
                });
            }
            positions.push(layerPos);
        }
        
        for (let l = 0; l < layers.length - 1; l++) {
            const from = positions[l];
            const to = positions[l + 1];
            
            const maxConn = 150;
            const totalConn = from.length * to.length;
            const step = Math.max(1, Math.ceil(totalConn / maxConn));
            
            let count = 0;
            for (let i = 0; i < from.length; i++) {
                for (let j = 0; j < to.length; j++) {
                    if (count % step !== 0) {
                        count++;
                        continue;
                    }
                    count++;
                    
                    const phase = (this.trainingVizPhase + i * 10 + j * 5) % 100;
                    const opacity = Math.sin(phase * Math.PI / 50) * 0.25 + 0.15;
                    
                    this.neuralVizCtx.strokeStyle = `rgba(59,130,246,${opacity})`;
                    this.neuralVizCtx.lineWidth = 1;
                    this.neuralVizCtx.setLineDash([2, 2]);
                    this.neuralVizCtx.lineDashOffset = -this.trainingVizPhase * 0.5;
                    this.neuralVizCtx.beginPath();
                    this.neuralVizCtx.moveTo(from[i].x, from[i].y);
                    this.neuralVizCtx.lineTo(to[j].x, to[j].y);
                    this.neuralVizCtx.stroke();
                }
            }
            this.neuralVizCtx.setLineDash([]);
        }
        
        const acts = this.currentActivations.length > 0 ? this.currentActivations : null;
        
        for (let l = 0; l < layers.length; l++) {
            const layerPos = positions[l];
            
            for (let n = 0; n < layerPos.length; n++) {
                const { x, y, index } = layerPos[n];
                
                let activation = 0.5;
                if (acts && acts[l]) {
                    activation = Math.min(Math.abs(acts[l][index] || 0) / 3, 1);
                } else {
                    const phase = (this.trainingVizPhase + n * 15) % 100;
                    activation = Math.sin(phase * Math.PI / 50) * 0.3 + 0.5;
                }
                
                const pulse = activation * 0.5 + 0.5;
                
                if (activation > 0.3) {
                    const glow = this.neuralVizCtx.createRadialGradient(x, y, 0, x, y, nodeRadius * 3);
                    glow.addColorStop(0, `${colors[l]}${Math.floor(pulse * 180).toString(16).padStart(2, '0')}`);
                    glow.addColorStop(1, 'rgba(0,0,0,0)');
                    this.neuralVizCtx.fillStyle = glow;
                    this.neuralVizCtx.beginPath();
                    this.neuralVizCtx.arc(x, y, nodeRadius * 3, 0, Math.PI * 2);
                    this.neuralVizCtx.fill();
                }
                
                this.neuralVizCtx.fillStyle = colors[l];
                this.neuralVizCtx.globalAlpha = pulse;
                this.neuralVizCtx.beginPath();
                this.neuralVizCtx.arc(x, y, nodeRadius * pulse, 0, Math.PI * 2);
                this.neuralVizCtx.fill();
                this.neuralVizCtx.globalAlpha = 1;
                
                this.neuralVizCtx.strokeStyle = colors[l];
                this.neuralVizCtx.lineWidth = 1.5;
                this.neuralVizCtx.beginPath();
                this.neuralVizCtx.arc(x, y, nodeRadius, 0, Math.PI * 2);
                this.neuralVizCtx.stroke();
            }
        }
        
        this.neuralVizCtx.fillStyle = '#9ca3af';
        this.neuralVizCtx.font = '9px sans-serif';
        this.neuralVizCtx.textAlign = 'center';
        const labels = ['Input', 'Hidden 1', 'Hidden 2', 'Output'];
        for (let l = 0; l < layers.length; l++) {
            this.neuralVizCtx.fillText(labels[l], spacing * (l + 1), 12);
        }
        
        if (this.trainingVizActive) {
            const pulse = Math.sin(this.trainingVizPhase / 10) * 0.3 + 0.7;
            this.neuralVizCtx.fillStyle = `rgba(59,130,246,${pulse})`;
            this.neuralVizCtx.font = 'bold 10px sans-serif';
            this.neuralVizCtx.fillText('TRAINING', w / 2, h - 10);
        }
        
        this.trainingVizPhase += 2;
    }
    
    draw() {
        const rect = this.canvas.getBoundingClientRect();
        const w = rect.width;
        const h = rect.height;
        
        this.ctx.clearRect(0, 0, w, h);
        
        const sky = this.ctx.createLinearGradient(0, 0, 0, h * 0.8);
        sky.addColorStop(0, '#0f172a');
        sky.addColorStop(0.6, '#1e293b');
        sky.addColorStop(1, '#334155');
        this.ctx.fillStyle = sky;
        this.ctx.fillRect(0, 0, w, h);
        
        this.ctx.fillStyle = 'rgba(255,255,255,0.4)';
        for (let i = 0; i < 40; i++) {
            const x = (i * 73) % w;
            const y = (i * 97) % (h * 0.6);
            const twinkle = Math.sin(this.animationTime * 3 + i) * 0.3 + 0.7;
            this.ctx.globalAlpha = twinkle;
            const size = (i % 3 === 0) ? 2 : 1;
            this.ctx.fillRect(x, y, size, size);
        }
        this.ctx.globalAlpha = 1;
        
        const gy = h * 0.85;
        const ground = this.ctx.createLinearGradient(0, gy, 0, h);
        ground.addColorStop(0, '#475569');
        ground.addColorStop(0.3, '#334155');
        ground.addColorStop(1, '#1e293b');
        this.ctx.fillStyle = ground;
        this.ctx.fillRect(0, gy, w, h - gy);
        
        this.ctx.shadowBlur = 4;
        this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
        this.ctx.strokeStyle = '#64748b';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(0, gy);
        this.ctx.lineTo(w, gy);
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        
        this.ctx.strokeStyle = 'rgba(71,85,105,0.2)';
        this.ctx.lineWidth = 1;
        for (let i = 1; i < 12; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(w * i / 12, gy);
            this.ctx.lineTo(w * i / 12, h);
            this.ctx.stroke();
        }
        
        const maxT = 2 * this.velocity * Math.sin(this.angle * Math.PI / 180) / this.gravity;
        const maxR = this.velocity * Math.cos(this.angle * Math.PI / 180) * maxT;
        const maxH = Math.pow(this.velocity * Math.sin(this.angle * Math.PI / 180), 2) / (2 * this.gravity);
        
        const scale = Math.min((w * 0.8) / maxR, (h * 0.65) / maxH);
        const ox = w * 0.12;
        const oy = gy;
        
        const toX = (x) => ox + x * scale;
        const toY = (y) => oy - y * scale;
        
        const lx = toX(0);
        const ly = toY(0);
        
        this.ctx.fillStyle = '#64748b';
        this.ctx.fillRect(lx - 25, ly, 50, 8);
        
        this.ctx.fillStyle = '#475569';
        this.ctx.beginPath();
        this.ctx.arc(lx - 12, ly + 8, 6, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(lx + 12, ly + 8, 6, 0, Math.PI * 2);
        this.ctx.fill();
        
        const rad = this.angle * Math.PI / 180;
        const recoilOffset = this.cannonRecoil;
        
        this.ctx.strokeStyle = '#64748b';
        this.ctx.lineWidth = 10;
        this.ctx.lineCap = 'round';
        this.ctx.shadowBlur = 6;
        this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
        this.ctx.beginPath();
        this.ctx.moveTo(lx - recoilOffset * Math.cos(rad), ly - recoilOffset * Math.sin(rad));
        this.ctx.lineTo(lx + (35 - recoilOffset) * Math.cos(rad), ly - (35 - recoilOffset) * Math.sin(rad));
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        
        this.ctx.fillStyle = '#475569';
        this.ctx.beginPath();
        this.ctx.arc(lx, ly, 14, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        this.cannonSmoke.forEach((smoke, i) => {
            smoke.life -= 0.02;
            smoke.x += smoke.vx;
            smoke.y += smoke.vy;
            smoke.radius += 0.3;
            
            if (smoke.life > 0) {
                this.ctx.fillStyle = `rgba(200,200,200,${smoke.life * 0.4})`;
                this.ctx.beginPath();
                this.ctx.arc(smoke.x, smoke.y, smoke.radius, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
        this.cannonSmoke = this.cannonSmoke.filter(s => s.life > 0);
        
        if (this.cannonRecoil > 0) {
            this.cannonRecoil -= 0.5;
        }
        
        const dt = maxT / 120;
        
        if (!this.neuralMode || !this.isTrained) {
            this.ctx.strokeStyle = 'rgba(59,130,246,0.7)';
            this.ctx.lineWidth = 2.5;
            this.ctx.setLineDash([6, 3]);
            this.ctx.shadowBlur = 6;
            this.ctx.shadowColor = 'rgba(59,130,246,0.4)';
            this.ctx.beginPath();
            
            for (let i = 0; i <= 120; i++) {
                const p = this.physics(i * dt, this.velocity, this.angle, this.gravity);
                if (p.y < 0) break;
                i === 0 ? this.ctx.moveTo(toX(p.x), toY(p.y)) : this.ctx.lineTo(toX(p.x), toY(p.y));
            }
            
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            this.ctx.shadowBlur = 0;
        }
        
        if (this.isTrained && this.neuralMode) {
            this.ctx.strokeStyle = 'rgba(16,185,129,0.15)';
            this.ctx.lineWidth = 1;
            this.ctx.setLineDash([2, 4]);
            
            for (let i = 0; i <= 10; i++) {
                const x = ox + (w - ox * 1.5) * i / 10;
                this.ctx.beginPath();
                this.ctx.moveTo(x, gy - h * 0.6);
                this.ctx.lineTo(x, gy);
                this.ctx.stroke();
            }
            
            for (let i = 0; i <= 8; i++) {
                const y = gy - h * 0.6 * i / 8;
                this.ctx.beginPath();
                this.ctx.moveTo(ox, y);
                this.ctx.lineTo(w - ox * 0.5, y);
                this.ctx.stroke();
            }
            this.ctx.setLineDash([]);
            
            this.ctx.strokeStyle = 'rgba(16,185,129,0.9)';
            this.ctx.lineWidth = 3;
            this.ctx.shadowBlur = 8;
            this.ctx.shadowColor = 'rgba(16,185,129,0.5)';
            this.ctx.beginPath();
            
            let first = true;
            for (let i = 0; i <= 120; i++) {
                const p = this.predict(i * dt, this.velocity, this.angle, this.gravity);
                if (!p || p.y < 0) break;
                first ? this.ctx.moveTo(toX(p.x), toY(p.y)) : this.ctx.lineTo(toX(p.x), toY(p.y));
                first = false;
            }
            
            this.ctx.stroke();
            this.ctx.shadowBlur = 0;
        }
        
        const curr = this.neuralMode && this.isTrained
            ? this.predict(this.animationTime, this.velocity, this.angle, this.gravity)
            : this.physics(this.animationTime, this.velocity, this.angle, this.gravity);
        
        if (curr && curr.y >= 0) {
            this.trailPositions.push({ x: curr.x, y: curr.y, t: Date.now() });
            const now = Date.now();
            this.trailPositions = this.trailPositions.filter(p => now - p.t < 800);
            
            this.trailPositions.forEach((p, idx) => {
                const age = now - p.t;
                const op = 1 - age / 800;
                const r = 4 * op;
                
                const col = this.neuralMode ? '16,185,129' : '59,130,246';
                this.ctx.fillStyle = `rgba(${col},${op * 0.7})`;
                this.ctx.shadowBlur = 4;
                this.ctx.shadowColor = `rgba(${col},${op * 0.5})`;
                this.ctx.beginPath();
                this.ctx.arc(toX(p.x), toY(p.y), r, 0, Math.PI * 2);
                this.ctx.fill();
            });
            this.ctx.shadowBlur = 0;
            
            const mx = toX(curr.x);
            const my = toY(curr.y);
            
            const glow = this.ctx.createRadialGradient(mx, my, 0, mx, my, 18);
            const gc = this.neuralMode ? '16,185,129' : '59,130,246';
            glow.addColorStop(0, `rgba(${gc},0.9)`);
            glow.addColorStop(0.4, `rgba(${gc},0.5)`);
            glow.addColorStop(1, 'rgba(0,0,0,0)');
            
            this.ctx.fillStyle = glow;
            this.ctx.beginPath();
            this.ctx.arc(mx, my, 18, 0, Math.PI * 2);
            this.ctx.fill();
            
            const ballGrad = this.ctx.createRadialGradient(mx - 3, my - 3, 1, mx, my, 9);
            ballGrad.addColorStop(0, this.neuralMode ? '#34d399' : '#60a5fa');
            ballGrad.addColorStop(1, this.neuralMode ? '#059669' : '#1e40af');
            this.ctx.fillStyle = ballGrad;
            this.ctx.beginPath();
            this.ctx.arc(mx, my, 9, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = 'rgba(255,255,255,0.6)';
            this.ctx.beginPath();
            this.ctx.arc(mx - 3, my - 3, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.fillStyle = this.neuralMode ? '#10b981' : '#3b82f6';
        this.ctx.font = 'bold 11px sans-serif';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(this.neuralMode ? 'NEURAL MODE' : 'PHYSICS MODE', w - 10, 20);
    }
    
    animate() {
        this.draw();
        this.drawTrainingViz();
        
        const maxT = 2 * this.velocity * Math.sin(this.angle * Math.PI / 180) / this.gravity;
        this.animationTime += this.animationSpeed;
        
        if (this.animationTime > maxT) {
            this.animationTime = 0;
            this.trailPositions = [];
            
            this.cannonRecoil = 8;
            const lx = 60;
            const ly = this.canvas.getBoundingClientRect().height * 0.85;
            const rad = this.angle * Math.PI / 180;
            
            for (let i = 0; i < 6; i++) {
                this.cannonSmoke.push({
                    x: lx + 30 * Math.cos(rad),
                    y: ly - 30 * Math.sin(rad),
                    vx: Math.cos(rad) * 2 + (Math.random() - 0.5),
                    vy: -Math.sin(rad) * 2 - Math.random(),
                    radius: 3 + Math.random() * 3,
                    life: 1
                });
            }
        }
        
        requestAnimationFrame(() => this.animate());
    }
    
    resetAnim() {
        this.animationTime = 0;
        this.trailPositions = [];
        this.cannonSmoke = [];
    }
    
    updateStatus(s) {
        const dot = document.getElementById('statusDot');
        const txt = document.getElementById('statusText');
        
        dot.className = 'status-dot';
        
        if (s === 'trained') {
            dot.classList.add('trained');
            txt.textContent = 'Trained';
        } else if (s === 'training') {
            dot.classList.add('training');
            txt.textContent = 'Training...';
        } else {
            txt.textContent = 'Untrained';
        }
    }
    
    reset() {
        if (this.model) this.model.dispose();
        this.model = null;
        this.stats = null;
        this.modelId = null;
        this.isTrained = false;
        this.neuralMode = false;
        this.lossHistory = [];
        this.trainingVizActive = false;
        this.currentActivations = [];
        this.trainingData = null;
        this.updateStatus('untrained');
        
        document.getElementById('modeToggle').checked = false;
        document.getElementById('modeToggle').disabled = true;
        document.getElementById('modeText').textContent = 'Physics';
        document.getElementById('trainingSection').classList.remove('active');
        document.getElementById('finalLoss').textContent = '—';
        document.getElementById('sampleCount').textContent = '0';
        document.getElementById('epochCount').textContent = '—';
        
        this.resetAnim();
    }
}

let engine;
window.addEventListener('DOMContentLoaded', async () => {
    engine = new NeuralDynamicsEngine();
});