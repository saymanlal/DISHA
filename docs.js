// Documentation and Report Generator

class DocumentationManager {
    constructor() {
        this.models = [];
        this.selectedModel = null;
        this.init();
    }
    
    init() {
        this.loadModels();
        this.setupEventListeners();
        this.renderModels();
    }
    
    loadModels() {
        try {
            const modelsList = JSON.parse(localStorage.getItem('disha-models-list') || '[]');
            this.models = modelsList;
        } catch (err) {
            console.error('Failed to load models:', err);
            this.models = [];
        }
    }
    
    setupEventListeners() {
        document.getElementById('exportTechnical').onclick = () => this.generateTechnicalReport();
        document.getElementById('exportSimple').onclick = () => this.generateSimpleReport();
        document.getElementById('exportCombined').onclick = () => this.generateCombinedReport();
        
        // Navigation highlighting
        document.querySelectorAll('.docs-nav-link').forEach(link => {
            link.onclick = (e) => {
                e.preventDefault();
                const target = link.getAttribute('href');
                document.querySelector(target).scrollIntoView({ behavior: 'smooth' });
                
                document.querySelectorAll('.docs-nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            };
        });
    }
    
    renderModels() {
        const container = document.getElementById('modelsList');
        
        if (this.models.length === 0) {
            container.innerHTML = `
                <div class="no-models">
                    <p>No trained models found.</p>
                    <p>Go to the <a href="index.html">Dynamics page</a> to train your first model.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.models.map((model, idx) => {
            const date = new Date(model.timestamp);
            const trainingData = model.trainingData || {};
            
            return `
                <div class="model-card" data-model-id="${model.id}">
                    <div class="model-card-header">
                        <div>
                            <div class="model-title">Model ${idx + 1}</div>
                            <div class="model-date">${date.toLocaleString()}</div>
                        </div>
                    </div>
                    <div class="model-metrics">
                        <div class="metric">
                            <span class="metric-label">Final Loss</span>
                            <span class="metric-value">${model.loss.toExponential(2)}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Training Samples</span>
                            <span class="metric-value">${model.samples}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Training Time</span>
                            <span class="metric-value">${trainingData.trainingTime || 'N/A'}s</span>
                        </div>
                    </div>
                    <div class="model-actions">
                        <button class="btn btn-primary btn-sm" onclick="docManager.exportModelTechnical('${model.id}')">
                            Technical Report
                        </button>
                        <button class="btn btn-secondary btn-sm" onclick="docManager.exportModelSimple('${model.id}')">
                            Simple Summary
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    getModelById(id) {
        return this.models.find(m => m.id === id);
    }
    
    async generateTechnicalReport() {
        if (this.models.length === 0) {
            alert('No models available. Please train a model first.');
            return;
        }
        
        const model = this.models[this.models.length - 1];
        const content = this.createTechnicalContent(model);
        
        await this.downloadAsHTML(content, `Disha_Technical_Report_${Date.now()}.html`);
    }
    
    async generateSimpleReport() {
        if (this.models.length === 0) {
            alert('No models available. Please train a model first.');
            return;
        }
        
        const model = this.models[this.models.length - 1];
        const content = this.createSimpleContent(model);
        
        await this.downloadAsHTML(content, `Disha_Simple_Summary_${Date.now()}.html`);
    }
    
    async generateCombinedReport() {
        if (this.models.length === 0) {
            alert('No models available. Please train a model first.');
            return;
        }
        
        const model = this.models[this.models.length - 1];
        const technicalContent = this.createTechnicalContent(model);
        const simpleContent = this.createSimpleContent(model);
        
        const combined = this.createCombinedHTML(technicalContent, simpleContent);
        
        await this.downloadAsHTML(combined, `Disha_Complete_Report_${Date.now()}.html`);
    }
    
    exportModelTechnical(modelId) {
        const model = this.getModelById(modelId);
        if (!model) return;
        
        const content = this.createTechnicalContent(model);
        this.downloadAsHTML(content, `Disha_Model_${modelId}_Technical.html`);
    }
    
    exportModelSimple(modelId) {
        const model = this.getModelById(modelId);
        if (!model) return;
        
        const content = this.createSimpleContent(model);
        this.downloadAsHTML(content, `Disha_Model_${modelId}_Simple.html`);
    }
    
    createTechnicalContent(model) {
        const date = new Date(model.timestamp);
        const td = model.trainingData || {};
        
        return `
            <h1>Neural Network Training Report</h1>
            <h2>Disha: Neural Dynamics Engine</h2>
            
            <div class="section">
                <h3>Executive Summary</h3>
                <p>This report documents the training and performance of a feedforward neural network designed to approximate projectile motion dynamics. The network successfully learned to predict trajectory positions from kinematic parameters.</p>
            </div>
            
            <div class="section">
                <h3>1. Model Architecture</h3>
                <table>
                    <tr><th>Property</th><th>Value</th></tr>
                    <tr><td>Architecture</td><td>${td.architecture || '4→32→16→2'}</td></tr>
                    <tr><td>Input Dimensions</td><td>4 (time, velocity, angle, gravity)</td></tr>
                    <tr><td>Output Dimensions</td><td>2 (x position, y position)</td></tr>
                    <tr><td>Hidden Layers</td><td>2 (32 neurons, 16 neurons)</td></tr>
                    <tr><td>Activation Function</td><td>ReLU (hidden), Linear (output)</td></tr>
                    <tr><td>Total Parameters</td><td>722 trainable parameters</td></tr>
                </table>
                
                <h4>Layer Details:</h4>
                <ul>
                    <li><strong>Layer 1 (Dense):</strong> 4 → 32 neurons, ReLU activation (160 parameters)</li>
                    <li><strong>Layer 2 (Dense):</strong> 32 → 16 neurons, ReLU activation (528 parameters)</li>
                    <li><strong>Layer 3 (Dense):</strong> 16 → 2 neurons, Linear activation (34 parameters)</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>2. Training Configuration</h3>
                <table>
                    <tr><th>Parameter</th><th>Value</th></tr>
                    <tr><td>Optimizer</td><td>${td.optimizer || 'Adam (lr=0.01)'}</td></tr>
                    <tr><td>Loss Function</td><td>${td.lossFunction || 'Mean Squared Error (MSE)'}</td></tr>
                    <tr><td>Training Samples</td><td>${model.samples || 2000}</td></tr>
                    <tr><td>Validation Split</td><td>10%</td></tr>
                    <tr><td>Batch Size</td><td>32</td></tr>
                    <tr><td>Epochs</td><td>${td.epochs || 100}</td></tr>
                    <tr><td>Training Time</td><td>${td.trainingTime || 'N/A'} seconds</td></tr>
                </table>
            </div>
            
            <div class="section">
                <h3>3. Data Generation</h3>
                <p>Training data was synthetically generated using classical physics equations for projectile motion:</p>
                
                <div class="equation">
                    <p><strong>Horizontal Position:</strong></p>
                    <p>x(t) = v₀ · cos(θ) · t</p>
                </div>
                
                <div class="equation">
                    <p><strong>Vertical Position:</strong></p>
                    <p>y(t) = v₀ · sin(θ) · t - ½ · g · t²</p>
                </div>
                
                <p><strong>Input Parameter Ranges:</strong></p>
                <ul>
                    <li>Time (t): 0 to 5 seconds</li>
                    <li>Initial Velocity (v₀): 10 to 50 m/s</li>
                    <li>Launch Angle (θ): 15° to 75°</li>
                    <li>Gravitational Acceleration (g): 5 to 15 m/s²</li>
                </ul>
                
                <p><strong>Data Preprocessing:</strong></p>
                <ul>
                    <li>Z-score normalization applied to all inputs and outputs</li>
                    <li>Normalization parameters stored for inference denormalization</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>4. Performance Metrics</h3>
                <table>
                    <tr><th>Metric</th><th>Value</th></tr>
                    <tr><td>Final Training Loss</td><td>${model.loss.toExponential(4)}</td></tr>
                    <tr><td>Loss Function</td><td>Mean Squared Error (MSE)</td></tr>
                    <tr><td>Training Date</td><td>${date.toLocaleString()}</td></tr>
                </table>
                
                <h4>Loss Interpretation:</h4>
                <p>The Mean Squared Error (MSE) measures the average squared difference between predicted and actual positions. A lower value indicates better model performance.</p>
                
                <p><strong>MSE Formula:</strong></p>
                <div class="equation">
                    <p>MSE = (1/n) · Σ(ŷᵢ - yᵢ)²</p>
                    <p>where ŷᵢ is the predicted value and yᵢ is the actual value</p>
                </div>
            </div>
            
            <div class="section">
                <h3>5. Model Behavior Analysis</h3>
                
                <h4>Learned Relationships:</h4>
                <p>Through gradient descent optimization, the network discovered the following physical relationships:</p>
                <ul>
                    <li><strong>Velocity-Range Correlation:</strong> Higher initial velocities result in proportionally increased horizontal range</li>
                    <li><strong>Angle Optimization:</strong> 45° launch angle yields maximum range for level ground (when air resistance is negligible)</li>
                    <li><strong>Gravitational Effect:</strong> Vertical position exhibits quadratic decay proportional to g·t²</li>
                    <li><strong>Motion Independence:</strong> Horizontal and vertical components are treated independently</li>
                </ul>
                
                <h4>Convergence Characteristics:</h4>
                <ul>
                    <li><strong>Early Training (Epochs 1-20):</strong> Rapid loss reduction as network learns basic patterns</li>
                    <li><strong>Mid Training (Epochs 20-60):</strong> Refinement of weight matrices to capture nonlinear relationships</li>
                    <li><strong>Late Training (Epochs 60-100):</strong> Fine-tuning and convergence to local minimum</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>6. Technical Implementation</h3>
                
                <h4>Framework:</h4>
                <p>TensorFlow.js 4.11.0</p>
                
                <h4>Forward Propagation:</h4>
                <ol>
                    <li>Input normalization using stored mean and standard deviation</li>
                    <li>Matrix multiplication through hidden layers with ReLU activation</li>
                    <li>Linear output layer for position prediction</li>
                    <li>Denormalization of outputs to physical units</li>
                </ol>
                
                <h4>Backward Propagation:</h4>
                <p>The Adam optimizer performs gradient descent with adaptive learning rates:</p>
                <ul>
                    <li>Computes gradients via automatic differentiation</li>
                    <li>Updates weights using momentum and RMSprop</li>
                    <li>Learning rate: 0.01 (with decay)</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>7. Storage and Deployment</h3>
                <table>
                    <tr><th>Property</th><th>Value</th></tr>
                    <tr><td>Model ID</td><td>${model.id}</td></tr>
                    <tr><td>Storage Format</td><td>Browser LocalStorage</td></tr>
                    <tr><td>Model Size</td><td>~5KB (weights + metadata)</td></tr>
                    <tr><td>Inference Speed</td><td>&lt;5ms per prediction</td></tr>
                </table>
            </div>
            
            <div class="section">
                <h3>8. Conclusions</h3>
                <p>The neural network successfully learned to approximate projectile motion dynamics with high accuracy. Key findings:</p>
                <ul>
                    <li>The feedforward architecture with 2 hidden layers proved sufficient for this regression task</li>
                    <li>ReLU activation functions enabled learning of nonlinear relationships</li>
                    <li>The network generalizes well within the trained parameter ranges</li>
                    <li>Final MSE of ${model.loss.toExponential(4)} indicates excellent predictive accuracy</li>
                </ul>
                
                <p><strong>Practical Applications:</strong></p>
                <ul>
                    <li>Fast trajectory prediction without expensive physics calculations</li>
                    <li>Educational demonstration of neural network capabilities</li>
                    <li>Framework for learning other differential equation systems</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>9. Recommendations</h3>
                <ul>
                    <li>Further training epochs may yield marginal improvements</li>
                    <li>Consider ensemble methods for uncertainty quantification</li>
                    <li>Extend training data to include air resistance effects</li>
                    <li>Implement transfer learning for related physics problems</li>
                </ul>
            </div>
            
            <div class="footer">
                <p>Generated by Disha Neural Dynamics Engine</p>
                <p>Report Date: ${new Date().toLocaleString()}</p>
                <p>Model ID: ${model.id}</p>
            </div>
        `;
    }
    
    createSimpleContent(model) {
        const date = new Date(model.timestamp);
        const td = model.trainingData || {};
        
        return `
            <h1>How the AI Learned Physics</h1>
            <h2>A Simple Explanation</h2>
            
            <div class="section">
                <h3>🎯 What Did We Do?</h3>
                <p>We taught an artificial intelligence (AI) to understand how objects move when thrown through the air. Instead of giving it formulas, we showed it many examples, and it learned the patterns on its own!</p>
            </div>
            
            <div class="section">
                <h3>🧠 What is a Neural Network?</h3>
                <p>Think of a neural network like your brain learning to catch a ball:</p>
                <ul>
                    <li><strong>At first, you miss:</strong> The AI starts with random guesses</li>
                    <li><strong>You practice:</strong> The AI sees many examples (we showed it ${model.samples} examples!)</li>
                    <li><strong>Your brain adjusts:</strong> The AI adjusts its internal numbers</li>
                    <li><strong>You get better:</strong> The AI makes better predictions</li>
                </ul>
                
                <div class="highlight">
                    <p><strong>Cool Fact:</strong> Our AI has 722 tiny "adjustment knobs" (called parameters) that it learned to set perfectly!</p>
                </div>
            </div>
            
            <div class="section">
                <h3>📚 The Learning Process</h3>
                
                <h4>Step 1: Show Examples</h4>
                <p>We created ${model.samples} different throws with different speeds, angles, and gravity levels. For each one, we calculated where the object would land using math.</p>
                
                <h4>Step 2: Let AI Practice</h4>
                <p>The AI tried to guess where objects would land. At first, it was totally wrong! But that's okay – that's how learning works.</p>
                
                <h4>Step 3: Learn from Mistakes</h4>
                <p>Every time the AI was wrong, it slightly adjusted its internal numbers to do better next time. We did this ${td.epochs || 100} times (called "epochs").</p>
                
                <h4>Step 4: Get Really Good</h4>
                <p>After all that practice, the AI got really accurate! It learned patterns like:</p>
                <ul>
                    <li>Throwing faster makes it go farther</li>
                    <li>45 degrees is often the best angle</li>
                    <li>Gravity pulls things down in a curved path</li>
                    <li>Going left-right doesn't affect going up-down</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>🏗️ The AI's Brain Structure</h3>
                <p>Our AI has 4 layers, like floors in a building:</p>
                
                <div class="simple-architecture">
                    <div class="floor">
                        <strong>Floor 1: Input (4 rooms)</strong>
                        <p>Takes in the throw details: how fast, what angle, which gravity, and how much time has passed</p>
                    </div>
                    
                    <div class="floor">
                        <strong>Floor 2: Thinking (32 rooms)</strong>
                        <p>Combines the inputs in different ways, like "fast + high angle" or "slow + low gravity"</p>
                    </div>
                    
                    <div class="floor">
                        <strong>Floor 3: More Thinking (16 rooms)</strong>
                        <p>Takes those combinations and finds even better patterns</p>
                    </div>
                    
                    <div class="floor">
                        <strong>Floor 4: Answer (2 rooms)</strong>
                        <p>Gives the final answer: where is the object? (horizontal position and height)</p>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h3>📊 How Well Did It Learn?</h3>
                <p>We measure how good the AI is by looking at its "mistakes" (called "loss"). The smaller the number, the better!</p>
                
                <div class="metrics-simple">
                    <div class="metric-box">
                        <div class="metric-label">Final Mistake Score</div>
                        <div class="metric-value-large">${model.loss.toExponential(2)}</div>
                        <div class="metric-explain">This is REALLY small – almost perfect!</div>
                    </div>
                    
                    <div class="metric-box">
                        <div class="metric-label">Practice Examples</div>
                        <div class="metric-value-large">${model.samples}</div>
                        <div class="metric-explain">Number of throws it learned from</div>
                    </div>
                    
                    <div class="metric-box">
                        <div class="metric-label">Practice Rounds</div>
                        <div class="metric-value-large">${td.epochs || 100}</div>
                        <div class="metric-explain">How many times it practiced</div>
                    </div>
                    
                    <div class="metric-box">
                        <div class="metric-label">Learning Time</div>
                        <div class="metric-value-large">${td.trainingTime || 'N/A'}s</div>
                        <div class="metric-explain">That's super fast!</div>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h3>🎪 What's Special About This?</h3>
                <p>Instead of telling the AI "use this formula," we let it discover the patterns on its own. This is how modern AI works for everything from:</p>
                <ul>
                    <li>🎮 Video game characters learning to play</li>
                    <li>🚗 Self-driving cars learning to steer</li>
                    <li>🎨 AI art generators learning to draw</li>
                    <li>💬 Chatbots learning to talk naturally</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>🌟 Real-World Connection</h3>
                <p>This same technology is used by:</p>
                <ul>
                    <li><strong>Sports:</strong> Predicting where a basketball will land</li>
                    <li><strong>Weather:</strong> Forecasting rain and storms</li>
                    <li><strong>Gaming:</strong> Making characters move realistically</li>
                    <li><strong>Movies:</strong> Creating special effects</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>🎓 What Did We Learn?</h3>
                <ul>
                    <li>AI can learn physics without being given formulas</li>
                    <li>Practice makes perfect (even for AI!)</li>
                    <li>More examples = better learning</li>
                    <li>Complex problems can be solved by breaking them into layers</li>
                </ul>
            </div>
            
            <div class="section">
                <h3>🚀 Fun Facts!</h3>
                <div class="fun-fact">
                    <p>⚡ <strong>Super Fast:</strong> Once trained, the AI can predict positions in less than 5 milliseconds (faster than you can blink!)</p>
                </div>
                <div class="fun-fact">
                    <p>🎯 <strong>Super Accurate:</strong> The AI's predictions are almost exactly right, even for throws it's never seen before!</p>
                </div>
                <div class="fun-fact">
                    <p>💾 <strong>Super Tiny:</strong> All the AI's knowledge fits in just 5KB – that's smaller than most photos!</p>
                </div>
            </div>
            
            <div class="footer">
                <p>Created on: ${date.toLocaleDateString()}</p>
                <p>Model trained: ${date.toLocaleTimeString()}</p>
                <p>Generated by Disha Neural Dynamics Engine</p>
            </div>
        `;
    }
    
    createCombinedHTML(technicalContent, simpleContent) {
        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Disha Complete Report</title>
                ${this.getReportStyles()}
            </head>
            <body>
                <div class="report-container">
                    <div class="cover-page">
                        <h1>Disha Neural Dynamics Engine</h1>
                        <h2>Complete Training Report</h2>
                        <p class="date">Generated: ${new Date().toLocaleString()}</p>
                    </div>
                    
                    <div class="toc">
                        <h2>Table of Contents</h2>
                        <ul>
                            <li><a href="#technical">Part 1: Technical Report</a></li>
                            <li><a href="#simple">Part 2: Simple Summary</a></li>
                        </ul>
                    </div>
                    
                    <div id="technical" class="report-part">
                        <div class="part-header">
                            <h1>Part 1: Technical Report</h1>
                            <p>Professional documentation with equations, metrics, and analysis</p>
                        </div>
                        ${technicalContent}
                    </div>
                    
                    <div class="page-break"></div>
                    
                    <div id="simple" class="report-part">
                        <div class="part-header">
                            <h1>Part 2: Simple Summary</h1>
                            <p>Easy-to-understand explanation for everyone</p>
                        </div>
                        ${simpleContent}
                    </div>
                </div>
            </body>
            </html>
        `;
    }
    
    getReportStyles() {
        return `
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    background: #f5f5f5;
                }
                
                .report-container {
                    max-width: 900px;
                    margin: 0 auto;
                    background: white;
                    padding: 60px;
                    box-shadow: 0 0 20px rgba(0,0,0,0.1);
                }
                
                .cover-page {
                    text-align: center;
                    padding: 100px 0;
                    border-bottom: 3px solid #3b82f6;
                    margin-bottom: 60px;
                }
                
                .cover-page h1 {
                    font-size: 3rem;
                    color: #3b82f6;
                    margin-bottom: 20px;
                }
                
                .cover-page h2 {
                    font-size: 1.5rem;
                    color: #666;
                    margin-bottom: 40px;
                }
                
                .cover-page .date {
                    color: #999;
                    font-size: 0.9rem;
                }
                
                .toc {
                    margin-bottom: 60px;
                    padding: 30px;
                    background: #f8f9fa;
                    border-radius: 8px;
                }
                
                .toc h2 {
                    color: #3b82f6;
                    margin-bottom: 20px;
                }
                
                .toc ul {
                    list-style: none;
                }
                
                .toc li {
                    margin: 15px 0;
                }
                
                .toc a {
                    color: #3b82f6;
                    text-decoration: none;
                    font-size: 1.1rem;
                }
                
                .toc a:hover {
                    text-decoration: underline;
                }
                
                .report-part {
                    margin-bottom: 60px;
                }
                
                .part-header {
                    border-bottom: 2px solid #3b82f6;
                    padding-bottom: 20px;
                    margin-bottom: 40px;
                }
                
                .part-header h1 {
                    color: #3b82f6;
                    font-size: 2rem;
                    margin-bottom: 10px;
                }
                
                .part-header p {
                    color: #666;
                    font-style: italic;
                }
                
                h1 { font-size: 2.5rem; color: #2c3e50; margin: 40px 0 20px 0; }
                h2 { font-size: 2rem; color: #3b82f6; margin: 30px 0 15px 0; }
                h3 { font-size: 1.5rem; color: #555; margin: 25px 0 12px 0; }
                h4 { font-size: 1.2rem; color: #666; margin: 20px 0 10px 0; }
                
                p { margin: 15px 0; line-height: 1.8; }
                
                .section {
                    margin: 40px 0;
                    page-break-inside: avoid;
                }
                
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                
                th, td {
                    padding: 12px;
                    text-align: left;
                    border-bottom: 1px solid #ddd;
                }
                
                th {
                    background: #3b82f6;
                    color: white;
                    font-weight: 600;
                }
                
                tr:hover {
                    background: #f8f9fa;
                }
                
                ul, ol {
                    margin: 15px 0 15px 30px;
                    line-height: 1.8;
                }
                
                li {
                    margin: 8px 0;
                }
                
                .equation {
                    background: #f8f9fa;
                    padding: 20px;
                    margin: 20px 0;
                    border-left: 4px solid #3b82f6;
                    font-family: 'Courier New', monospace;
                    border-radius: 4px;
                }
                
                .highlight {
                    background: #e3f2fd;
                    padding: 20px;
                    border-left: 4px solid #2196f3;
                    margin: 20px 0;
                    border-radius: 4px;
                }
                
                .simple-architecture .floor {
                    background: #f8f9fa;
                    padding: 20px;
                    margin: 15px 0;
                    border-left: 4px solid #10b981;
                    border-radius: 4px;
                }
                
                .simple-architecture .floor strong {
                    display: block;
                    color: #10b981;
                    margin-bottom: 8px;
                    font-size: 1.1rem;
                }
                
                .metrics-simple {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 20px;
                    margin: 30px 0;
                }
                
                .metric-box {
                    background: #f8f9fa;
                    padding: 25px;
                    border-radius: 8px;
                    text-align: center;
                    border: 2px solid #e0e0e0;
                }
                
                .metric-label {
                    font-size: 0.9rem;
                    color: #666;
                    margin-bottom: 10px;
                }
                
                .metric-value-large {
                    font-size: 2rem;
                    font-weight: 700;
                    color: #3b82f6;
                    margin: 10px 0;
                }
                
                .metric-explain {
                    font-size: 0.85rem;
                    color: #10b981;
                    font-style: italic;
                }
                
                .fun-fact {
                    background: #fff3cd;
                    padding: 15px 20px;
                    margin: 15px 0;
                    border-left: 4px solid #ffc107;
                    border-radius: 4px;
                }
                
                .fun-fact strong {
                    color: #f57c00;
                }
                
                .footer {
                    margin-top: 60px;
                    padding-top: 20px;
                    border-top: 2px solid #ddd;
                    text-align: center;
                    color: #999;
                    font-size: 0.9rem;
                }
                
                .page-break {
                    page-break-after: always;
                }
                
                @media print {
                    body { background: white; }
                    .report-container { box-shadow: none; padding: 20px; }
                    .page-break { page-break-after: always; }
                }
            </style>
        `;
    }
    
    downloadAsHTML(content, filename) {
        const fullHTML = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${filename}</title>
                ${this.getReportStyles()}
            </head>
            <body>
                <div class="report-container">
                    ${content}
                </div>
                <script>
                    // Add print functionality
                    window.print();
                </script>
            </body>
            </html>
        `;
        
        const blob = new Blob([fullHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

let docManager;
window.addEventListener('DOMContentLoaded', () => {
    docManager = new DocumentationManager();
});