(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class VisualizersManager {
        constructor() {
            this.dom = {
                visualizeAngleBtn: document.getElementById('visualize-angle-btn'),
                angleLineOverlay: document.getElementById('angle-line-overlay'),
                angleLine: document.querySelector('.angle-line'),
                sketchPositionBtn: document.getElementById('sketch-position-btn'),
                sketchOverlay: document.getElementById('position-sketch-overlay'),
            };
            this.layer = null;
            this._initEventListeners();
        }

        update(layer) {
            this.layer = layer;
            this.updateAngleVisualizer();
            this.updateActivePoint();
        }

        updateAngleVisualizer() {
            if (this.dom.angleLineOverlay.classList.contains('visible')) {
                this.dom.angleLine.style.transform = `rotate(${this.layer.angle - 90}deg)`;
            }
        }

        updateActivePoint() {
            if (!this.dom.sketchOverlay.classList.contains('visible')) return;
            
            if (this.layer.position.includes('%')) {
                const point = this.dom.sketchOverlay.querySelector('.sketch-point.active');
                if (point) {
                    const [x, y] = this.layer.position.split(' ');
                    point.style.left = x;
                    point.style.top = y;
                }
            } else {
                 const currentValue = this.layer.position.trim().toLowerCase();
                 this.dom.sketchOverlay.querySelectorAll('.sketch-point').forEach(p => p.classList.toggle('active', p.dataset.position === currentValue));
            }
        }

        _initEventListeners() {
            this.dom.visualizeAngleBtn.addEventListener('click', () => {
                this.dom.visualizeAngleBtn.classList.toggle('active');
                this.dom.angleLineOverlay.classList.toggle('visible');
                this.updateAngleVisualizer();
            });

            this.dom.sketchPositionBtn.addEventListener('click', () => {
                this.dom.sketchPositionBtn.classList.toggle('active');
                this.dom.sketchOverlay.classList.toggle('visible');

                 if (this.dom.sketchOverlay.classList.contains('visible')) {
                    const positionMap = { 'top left': { top: '0%', left: '0%' }, 'top': { top: '0%', left: '50%' }, 'top right': { top: '0%', left: '100%' }, 'left': { top: '50%', left: '0%' }, 'center': { top: '50%', left: '50%' }, 'right': { top: '50%', left: '100%' }, 'bottom left': { top: '100%', left: '0%' }, 'bottom': { top: '100%', left: '50%' }, 'bottom right': { top: '100%', left: '100%' } };
                    this.dom.sketchOverlay.innerHTML = '';
                    const grid = document.createElement('div'); grid.className = 'sketch-grid';
                    ['33.33%', '66.66%'].forEach(pos => {
                        const vLine = document.createElement('div'); vLine.className = 'sketch-grid-line vertical'; vLine.style.left = pos; grid.appendChild(vLine);
                        const hLine = document.createElement('div'); hLine.className = 'sketch-grid-line horizontal'; hLine.style.top = pos; grid.appendChild(hLine);
                    });
                    this.dom.sketchOverlay.appendChild(grid);

                    if (this.layer && this.layer.position.includes('%')) {
                        const point = document.createElement('div');
                        point.className = 'sketch-point active';
                        this.dom.sketchOverlay.appendChild(point);
                    } else {
                        for (const pos in positionMap) {
                            const point = document.createElement('div'); point.className = 'sketch-point';
                            point.style.top = positionMap[pos].top;
                            point.style.left = positionMap[pos].left;
                            point.dataset.position = pos;
                            this.dom.sketchOverlay.appendChild(point);
                        }
                    }
                    this.updateActivePoint();
                }
            });
        }
    }

    window.GradiantTools.VisualizersManager = VisualizersManager;
})();