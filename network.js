// Network Visualizer with Demo Mode, Multi-Model Support, and Weight Hover
// (Using the content from your provided document #6 - network.js)
class NetworkVisualizer {
    constructor() {
        this.model = null;
        this.loaded = false;
        this.demoMode = true;
        
        this.time = 1;
        this.velocity = 25;
        this.angle = 45;
        this.gravity = 9.81;
        
        this.stats = null;
        this.modelId = null;
        
        this.showWeights = true;
        this.animateFlow = true;
        this.activations = [];
        this.weights = [];
        this.weightConnections = [];
        this.flowPhase = 0;
        
        this.demoActivations = [];
        this.demoWeights = [];
        this.demoPhase = 0;
        
        this.canvas = document.getElementById('networkCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.tooltip = document.getElementById('weightTooltip');
        
        this.hoveredWeight = null;
        
        this.init();
        this.setupCanvas();
        this.initDemo();
        this.populateModelList();
        this.animate();
    }
    
    init() {
        document.getElementById('timeSlider').oninput = (e) => {
            this.time = parseFloat(e.target.value);
            document.getElementById('timeValue').textContent = `${this.time.toFixed(1)} s`;
            if (this.loaded) this.predict();
            else this.updateDemo();
        };
        
        document.getElementById('netVelocitySlider').oninput = (e) => {
            this.velocity = parseFloat(e.target.value);
            document.getElementById('netVelocityValue').textContent = `${this.velocity.toFixed(0)} m/s`;
            if (this.loaded) this.predict();
            else this.updateDemo();
        };
        
        document.getElementById('netAngleSlider').oninput = (e) => {
            this.angle = parseFloat(e.target.value);
            document.getElementById('netAngleValue').textContent = `${this.angle.toFixed(0)}°`;
            if (this.loaded) this.predict();
            else this.updateDemo();
        };
        
        document.getElementById('netGravitySlider').oninput = (e) => {
            this.gravity = parseFloat(e.target.value);
            document.getElementById('netGravityValue').textContent = `${this.gravity.toFixed(1)} m/s²`;
            if (this.loaded) this.predict();
            else this.updateDemo();
        };
        
        document.getElementById('showWeights').onchange = (e) => {
            this.showWeights = e.target.checked;
        };
        
        document.getElementById('animateFlow').onchange = (e) => {
            this.animateFlow = e.target.checked;
        };
        
        document.getElementById('loadModelBtn').onclick = () => this.loadSelectedModel();
        document.getElementById('demoModeBtn').onclick = () => this.switchToDemoMode();
        
        document.getElementById('modelSelect').onchange = (e) => {
            this.modelId = e.target.value;
        };
        
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
        
        this.updateStatus('demo');
    }
    
    setupCanvas() {
        const resize = () => {
            const rect = this.canvas.getBoundingClientRect();
            this.canvas.width = rect.width * devicePixelRatio;
            this.canvas.height = rect.height * devicePixelRatio;
            this.ctx.scale(devicePixelRatio, devicePixelRatio);
        };
        
        resize();
        window.onresize = resize;
    }
    
    initDemo() {
        this.demoActivations = [
            [0.2, 0.5, 0.6, 0.65],
            Array(32).fill(0).map(() => Math.random() * 2),
            Array(16).fill(0).map(() => Math.random() * 2),
            [25, 15]
        ];
        
        this.demoWeights = [
            { w: Array(4).fill(0).map(() => Array(32).fill(0).map(() => (Math.random() - 0.5) * 2)) },
            { w: Array(32).fill(0).map(() => Array(16).fill(0).map(() => (Math.random() - 0.5) * 2)) },
            { w: Array(16).fill(0).map(() => Array(2).fill(0).map(() => (Math.random() - 0.5) * 2)) }
        ];
        
        this.weights = this.demoWeights;
        this.updateDemo();
    }
    
    updateDemo() {
        this.demoActivations[0] = [
            this.time / 5, 
            this.velocity / 50, 
            this.angle / 75, 
            this.gravity / 15
        ];
        
        for (let i = 0; i < 32; i++) {
            let sum = 0;
            for (let j = 0; j < 4; j++) {
                sum += this.demoActivations[0][j] * this.demoWeights[0].w[j][i];
            }
            this.demoActivations[1][i] = Math.max(0, sum + Math.sin(this.demoPhase + i * 0.1) * 0.3);
        }
        
        for (let i = 0; i < 16; i++) {
            let sum = 0;
            for (let j = 0; j < 32; j++) {
                sum += this.demoActivations[1][j] * this.demoWeights[1].w[j][i];
            }
            this.demoActivations[2][i] = Math.max(0, sum + Math.cos(this.demoPhase + i * 0.1) * 0.3);
        }
        
        for (let i = 0; i < 2; i++) {
            let sum = 0;
            for (let j = 0; j < 16; j++) {
                sum += this.demoActivations[2][j] * this.demoWeights[2].w[j][i];
            }
            this.demoActivations[3][i] = Math.abs(sum) * 10;
        }
        
        this.activations = this.demoActivations;
        
        document.getElementById('outputX').textContent = `${this.demoActivations[3][0].toFixed(2)}m`;
        document.getElementById('outputY').textContent = `${this.demoActivations[3][1].toFixed(2)}m`;
        
        const physics = this.physics(this.time, this.velocity, this.angle, this.gravity);
        document.getElementById('physicsX').textContent = `${physics.x.toFixed(2)}m`;
        document.getElementById('physicsY').textContent = `${physics.y.toFixed(2)}m`;
        
        const error = Math.sqrt(
            Math.pow(this.demoActivations[3][0] - physics.x, 2) + 
            Math.pow(this.demoActivations[3][1] - physics.y, 2)
        );
        document.getElementById('errorValue').textContent = `${error.toFixed(3)}m`;
        
        document.getElementById('totalParams').textContent = '722';
        document.getElementById('activeNeurons').textContent = '~35';
        document.getElementById('maxActivation').textContent = '1.8';
        document.getElementById('inferenceTime').textContent = 'Demo';
    }
    
    populateModelList() {
        try {
            const modelsList = JSON.parse(localStorage.getItem('disha-models-list') || '[]');
            const select = document.getElementById('modelSelect');
            select.innerHTML = '';
            
            if (modelsList.length === 0) {
                select.innerHTML = '<option>No models found</option>';
                document.getElementById('modelSelector').style.display = 'none';
            } else {
                document.getElementById('modelSelector').style.display = 'block';
                modelsList.forEach((model, idx) => {
                    const date = new Date(model.timestamp);
                    const option = document.createElement('option');
                    option.value = model.id;
                    option.textContent = `Model ${idx + 1} - Loss: ${model.loss.toExponential(2)} (${date.toLocaleTimeString()})`;
                    select.appendChild(option);
                });
                this.modelId = modelsList[modelsList.length - 1].id;
                select.value = this.modelId;
            }
        } catch (err) {
            console.error('Failed to populate model list:', err);
        }
    }
    
    async loadSelectedModel() {
        if (!this.modelId) {
            alert('No model selected or no models available. Train a model on the Dynamics page first.');
            return;
        }
        
        const btn = document.getElementById('loadModelBtn');
        btn.disabled = true;
        btn.textContent = 'Loading...';
        this.updateStatus('loading');
        
        try {
            const modelsList = JSON.parse(localStorage.getItem('disha-models-list') || '[]');
            const modelInfo = modelsList.find(m => m.id === this.modelId);
            
            if (!modelInfo) {
                throw new Error('Model not found');
            }
            
            this.model = await tf.loadLayersModel(`localstorage://${this.modelId}`);
            this.stats = modelInfo.stats;
            this.loaded = true;
            this.demoMode = false;
            
            this.extractWeights();
            this.updateStatus('loaded');
            
            btn.textContent = 'Model Loaded ✓';
            btn.style.background = 'var(--accent-neural)';
            btn.style.display = 'none';
            
            document.getElementById('demoModeBtn').style.display = 'block';
            
            document.getElementById('totalParams').textContent = this.model.countParams();
            
            this.predict();
            
            console.log('Model loaded:', this.modelId);
            
        } catch (err) {
            console.error('Load error:', err);
            alert(err.message || 'Failed to load model');
            btn.disabled = false;
            btn.textContent = 'Load Trained Model';
            this.updateStatus('demo');
        }
    }
    
    switchToDemoMode() {
        this.loaded = false;
        this.demoMode = true;
        
        if (this.model) {
            this.model.dispose();
            this.model = null;
        }
        
        this.stats = null;
        this.activations = [];
        this.weights = this.demoWeights;
        
        document.getElementById('loadModelBtn').style.display = 'block';
        document.getElementById('loadModelBtn').disabled = false;
        document.getElementById('loadModelBtn').textContent = 'Load Trained Model';
        document.getElementById('loadModelBtn').style.background = 'var(--accent-physics)';
        document.getElementById('demoModeBtn').style.display = 'none';
        
        this.updateStatus('demo');
        this.initDemo();
    }
    
    extractWeights() {
        this.weights = [];
        for (let i = 0; i < this.model.layers.length; i++) {
            const layerWeights = this.model.layers[i].getWeights();
            if (layerWeights.length > 0) {
                this.weights.push({ w: layerWeights[0].arraySync() });
            }
        }
    }
    
    physics(t, v, a, g) {
        const rad = a * Math.PI / 180;
        return {
            x: v * Math.cos(rad) * t,
            y: v * Math.sin(rad) * t - 0.5 * g * t * t
        };
    }
    
    predict() {
        if (!this.model || !this.loaded || !this.stats) return;
        
        const start = performance.now();
        
        const result = tf.tidy(() => {
            const input = tf.tensor2d([[this.time, this.velocity, this.angle, this.gravity]]);
            const norm = input.sub(this.stats.xMean).div(this.stats.xStd);
            
            this.activations = [norm.arraySync()[0]];
            
            let curr = norm;
            for (let i = 0; i < this.model.layers.length; i++) {
                curr = this.model.layers[i].apply(curr);
                this.activations.push(curr.arraySync()[0]);
            }
            
            const denorm = curr.mul(this.stats.yStd).add(this.stats.yMean);
            return denorm.arraySync()[0];
        });
        
        const time = (performance.now() - start).toFixed(2);
        
        document.getElementById('outputX').textContent = `${result[0].toFixed(2)}m`;
        document.getElementById('outputY').textContent = `${result[1].toFixed(2)}m`;
        
        const physics = this.physics(this.time, this.velocity, this.angle, this.gravity);
        document.getElementById('physicsX').textContent = `${physics.x.toFixed(2)}m`;
        document.getElementById('physicsY').textContent = `${physics.y.toFixed(2)}m`;
        
        const error = Math.sqrt(Math.pow(result[0] - physics.x, 2) + Math.pow(result[1] - physics.y, 2));
        document.getElementById('errorValue').textContent = `${error.toFixed(3)}m`;
        
        let active = 0;
        let max = 0;
        for (let i = 1; i < this.activations.length - 1; i++) {
            for (let j = 0; j < this.activations[i].length; j++) {
                if (this.activations[i][j] > 0.01) active++;
                max = Math.max(max, Math.abs(this.activations[i][j]));
            }
        }
        
        document.getElementById('activeNeurons').textContent = active;
        document.getElementById('maxActivation').textContent = max.toFixed(2);
        document.getElementById('inferenceTime').textContent = `${time}ms`;
    }
    
    handleMouseMove(e) {
        if (!this.showWeights || !this.weights.length) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const w = rect.width;
        const h = rect.height;
        const layers = [4, 32, 16, 2];
        const spacing = w / (layers.length + 1);
        
        let found = null;
        let minDist = 10;
        
        for (let l = 0; l < layers.length - 1; l++) {
            const displayN1 = Math.min(layers[l], l === 0 ? 4 : l === 1 ? 12 : 8);
            const displayN2 = Math.min(layers[l + 1], l + 1 === 1 ? 12 : l + 1 === 2 ? 8 : 2);
            
            const x1 = spacing * (l + 1);
            const x2 = spacing * (l + 2);
            
            const totalH1 = Math.min(h * 0.85, displayN1 * 25);
            const space1 = totalH1 / (displayN1 + 1);
            const startY1 = (h - totalH1) / 2;
            
            const totalH2 = Math.min(h * 0.85, displayN2 * 25);
            const space2 = totalH2 / (displayN2 + 1);
            const startY2 = (h - totalH2) / 2;
            
            for (let i = 0; i < displayN1; i++) {
                const y1 = startY1 + space1 * (i + 1);
                const fromIdx = Math.floor(i * layers[l] / displayN1);
                
                for (let j = 0; j < displayN2; j++) {
                    const y2 = startY2 + space2 * (j + 1);
                    const toIdx = Math.floor(j * layers[l + 1] / displayN2);
                    
                    const dist = this.pointToLineDistance(mouseX, mouseY, x1, y1, x2, y2);
                    
                    if (dist < minDist) {
                        minDist = dist;
                        const weight = this.weights[l].w[fromIdx][toIdx];
                        found = {
                            layer: l,
                            from: fromIdx,
                            to: toIdx,
                            weight: weight,
                            x: (x1 + x2) / 2,
                            y: (y1 + y2) / 2
                        };
                    }
                }
            }
        }
        
        if (found) {
            this.hoveredWeight = found;
            this.showTooltip(found, e.clientX, e.clientY);
        } else {
            this.hoveredWeight = null;
            this.hideTooltip();
        }
    }
    
    pointToLineDistance(px, py, x1, y1, x2, y2) {
        const A = px - x1;
        const B = py - y1;
        const C = x2 - x1;
        const D = y2 - y1;
        
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;
        
        if (lenSq !== 0) param = dot / lenSq;
        
        let xx, yy;
        
        if (param < 0) {
            xx = x1;
            yy = y1;
        } else if (param > 1) {
            xx = x2;
            yy = y2;
        } else {
            xx = x1 + param * C;
            yy = y1 + param * D;
        }
        
        const dx = px - xx;
        const dy = py - yy;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    showTooltip(weightInfo, x, y) {
        const tooltip = this.tooltip;
        tooltip.innerHTML = `
            <div class="weight-info">
                <div>Layer ${weightInfo.layer} → ${weightInfo.layer + 1}</div>
                <div>From: Neuron ${weightInfo.from}</div>
                <div>To: Neuron ${weightInfo.to}</div>
                <div class="weight-value">Weight: ${weightInfo.weight.toFixed(4)}</div>
                <div style="color: ${weightInfo.weight > 0 ? '#3b82f6' : '#ef4444'}">
                    ${weightInfo.weight > 0 ? 'Excitatory' : 'Inhibitory'}
                </div>
            </div>
        `;
        
        tooltip.style.left = `${x + 15}px`;
        tooltip.style.top = `${y + 15}px`;
        tooltip.classList.add('show');
    }
    
    hideTooltip() {
        this.tooltip.classList.remove('show');
    }
    
    handleMouseLeave() {
        this.hoveredWeight = null;
        this.hideTooltip();
    }
    
    draw() {
        const rect = this.canvas.getBoundingClientRect();
        const w = rect.width;
        const h = rect.height;
        
        this.ctx.clearRect(0, 0, w, h);
        
        const bg = this.ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0a0e1a');
        bg.addColorStop(1, '#1a2033');
        this.ctx.fillStyle = bg;
        this.ctx.fillRect(0, 0, w, h);
        
        const acts = this.activations.length > 0 ? this.activations : this.demoActivations;
        if (!acts.length) return;
        
        const layers = [4, 32, 16, 2];
        const colors = ['#3b82f6', '#a855f7', '#ec4899', '#10b981'];
        
        const spacing = w / (layers.length + 1);
        const maxRadius = Math.min(9, w / 100);
        
        const positions = [];
        for (let l = 0; l < layers.length; l++) {
            const layerPos = [];
            const n = layers[l];
            const x = spacing * (l + 1);
            
            const displayN = Math.min(n, l === 1 ? 12 : l === 2 ? 8 : n);
            const totalH = Math.min(h * 0.85, displayN * 25);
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
        
        if (this.showWeights && this.weights.length) {
            for (let l = 0; l < layers.length - 1; l++) {
                const from = positions[l];
                const to = positions[l + 1];
                const ws = this.weights[l].w;
                
                const maxConn = 400;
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
                        
                        const fromIdx = from[i].index;
                        const toIdx = to[j].index;
                        
                        if (fromIdx >= ws.length || toIdx >= ws[fromIdx].length) continue;
                        
                        const weight = ws[fromIdx][toIdx];
                        const abs = Math.abs(weight);
                        const norm = Math.min(abs / 2, 1);
                        
                        const isHovered = this.hoveredWeight && 
                                        this.hoveredWeight.layer === l && 
                                        this.hoveredWeight.from === fromIdx && 
                                        this.hoveredWeight.to === toIdx;
                        
                        const op = isHovered ? 0.9 : norm * 0.5;
                        const lw = isHovered ? 3 : norm * 2 + 0.5;
                        
                        const col = weight > 0 ? `rgba(59,130,246,${op})` : `rgba(239,68,68,${op})`;
                        
                        this.ctx.strokeStyle = col;
                        this.ctx.lineWidth = lw;
                        
                        if (this.animateFlow && !isHovered) {
                            this.ctx.setLineDash([4, 4]);
                            this.ctx.lineDashOffset = -this.flowPhase;
                        } else {
                            this.ctx.setLineDash([]);
                        }
                        
                        if (isHovered) {
                            this.ctx.shadowBlur = 8;
                            this.ctx.shadowColor = col;
                        }
                        
                        this.ctx.beginPath();
                        this.ctx.moveTo(from[i].x, from[i].y);
                        this.ctx.lineTo(to[j].x, to[j].y);
                        this.ctx.stroke();
                        
                        this.ctx.shadowBlur = 0;
                    }
                }
                
                this.ctx.setLineDash([]);
            }
        }
        
        for (let l = 0; l < layers.length; l++) {
            const layerPos = positions[l];
            const layerAct = acts[l] || [];
            
            for (let n = 0; n < layerPos.length; n++) {
                const { x, y, index } = layerPos[n];
                const act = layerAct[index] || 0;
                
                const norm = Math.min(Math.abs(act) / 3, 1);
                const intensity = norm * 0.9 + 0.3;
                const radius = maxRadius * (0.7 + norm * 0.3);
                
                if (norm > 0.3) {
                    const glowRadius = radius * 2.8;
                    const glow = this.ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
                    const color = colors[l];
                    glow.addColorStop(0, `${color}${Math.floor(intensity * 0.7 * 255).toString(16).padStart(2, '0')}`);
                    glow.addColorStop(1, 'rgba(0,0,0,0)');
                    this.ctx.fillStyle = glow;
                    
                    this.ctx.beginPath();
                    this.ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
                    this.ctx.fill();
                }
                
                this.ctx.fillStyle = this.adjustColor(colors[l], intensity);
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.strokeStyle = colors[l];
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
                
                if (norm > 0.7) {
                    this.ctx.fillStyle = 'rgba(255,255,255,0.5)';
                    this.ctx.beginPath();
                    this.ctx.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
        }
        
        this.ctx.fillStyle = '#9ca3af';
        this.ctx.font = '10px sans-serif';
        this.ctx.textAlign = 'center';
        
        const labels = ['Input', 'Hidden 1', 'Hidden 2', 'Output'];
        for (let l = 0; l < layers.length; l++) {
            this.ctx.fillText(labels[l], spacing * (l + 1), 15);
            this.ctx.fillText(`(${layers[l]})`, spacing * (l + 1), 28);
        }
        
        if (this.demoMode) {
            const pulse = Math.sin(this.demoPhase / 15) * 0.3 + 0.7;
            this.ctx.fillStyle = `rgba(168,85,247,${pulse})`;
            this.ctx.font = 'bold 11px sans-serif';
            this.ctx.fillText('DEMO MODE', w / 2, h - 12);
        } else if (this.loaded) {
            const pulse = Math.sin(this.flowPhase / 5) * 0.3 + 0.7;
            this.ctx.fillStyle = `rgba(16,185,129,${pulse})`;
            this.ctx.font = 'bold 10px sans-serif';
            
            this.ctx.beginPath();
            this.ctx.arc(w - 50, h - 15, 4, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillText('LIVE', w - 40, h - 12);
        }
    }
    
    adjustColor(hex, intensity) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgb(${Math.round(r * intensity)},${Math.round(g * intensity)},${Math.round(b * intensity)})`;
    }
    
    animate() {
        this.draw();
        
        if (this.animateFlow) {
            this.flowPhase += 0.8;
            if (this.flowPhase > 8) this.flowPhase = 0;
        }
        
        if (this.demoMode) {
            this.demoPhase += 1;
            if (this.demoPhase % 30 === 0) {
                this.updateDemo();
            }
        }
        
        requestAnimationFrame(() => this.animate());
    }
    
    updateStatus(s) {
        const dot = document.getElementById('netStatusDot');
        const txt = document.getElementById('netStatusText');
        
        dot.className = 'status-dot';
        
        if (s === 'loaded') {
            dot.classList.add('trained');
            txt.textContent = 'Model Loaded';
        } else if (s === 'loading') {
            dot.classList.add('training');
            txt.textContent = 'Loading...';
        } else if (s === 'demo') {
            dot.classList.add('training');
            txt.textContent = 'Demo Mode';
        }
    }
}

let visualizer;
window.addEventListener('DOMContentLoaded', () => {
    visualizer = new NetworkVisualizer();
});
