(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class ColorPicker {
        constructor() {
            // Referencias a los elementos del DOM que este módulo controlará
            this.dom = {
                colorPicker: document.getElementById('color-picker'),
                pickerHandle: document.getElementById('picker-handle'),
                lightnessSlider: document.getElementById('lightness-slider'), lightnessHandle: document.getElementById('lightness-handle'),
                hueSlider: document.getElementById('hue-slider'), hueHandle: document.getElementById('hue-handle'),
                alphaSlider: document.getElementById('alpha-slider'), alphaHandle: document.getElementById('alpha-handle'),
                inputR: document.getElementById('input-r'), inputG: document.getElementById('input-g'),
                inputB: document.getElementById('input-b'), inputA: document.getElementById('input-a'),
                inputHex: document.getElementById('input-hex'),
                nativeColorInput: document.getElementById('native-color-input'),
                nativePickerBtn: document.getElementById('native-picker-btn'),
            };

            this.color = { r: 0, g: 0, b: 0, a: 1 };
            this.hsv = { h: 0, s: 0, v: 0 };
            
            this._initEventListeners();
        }

        // Método público para que la app principal le diga qué color mostrar
        update(newColor) {
            this.color = { ...newColor };
            this.hsv = window.GradiantTools.rgbToHsv(this.color.r, this.color.g, this.color.b);
            this.render();
        }

        // Actualiza la UI del selector de color basándose en el estado interno
        render() {
            const { r, g, b, a } = this.color;
            const { h, s, v } = this.hsv;
            const { rgbToHex, hsvToRgb } = window.GradiantTools;

            this.dom.inputR.value = r;
            this.dom.inputG.value = g;
            this.dom.inputB.value = b;
            this.dom.inputA.value = Math.round(a * 100);
            this.dom.inputHex.value = rgbToHex(r, g, b);
            
            const pureHue = hsvToRgb(h, 100, 100);
            this.dom.colorPicker.style.background = `linear-gradient(to top, black, transparent), linear-gradient(to right, white, rgb(${pureHue.r}, ${pureHue.g}, ${pureHue.b}))`;
            this.dom.pickerHandle.style.left = `${s}%`;
            this.dom.pickerHandle.style.top = `${100 - v}%`;
            
            this.dom.lightnessSlider.style.background = `linear-gradient(to right, white, rgb(${pureHue.r}, ${pureHue.g}, ${pureHue.b}), black)`;
            let lightnessPercent = (s < 100 && v === 100) ? s / 2 : 50 + (100 - v) / 2;
            this.dom.lightnessHandle.style.left = `${lightnessPercent}%`;
            this.dom.lightnessHandle.textContent = Math.round(v);

            this.dom.hueHandle.style.left = `${h / 3.6}%`;
            this.dom.alphaHandle.style.left = `${a * 100}%`;
            this.dom.alphaSlider.style.background = `linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0), rgba(${r}, ${g}, ${b}, 1)), repeating-linear-gradient(45deg, #ccc, #ccc 4px, #fff 4px, #fff 8px)`;
        }

        _initEventListeners() {
            this.dom.inputR.addEventListener('change', () => this._handleRGBChange());
            this.dom.inputG.addEventListener('change', () => this._handleRGBChange());
            this.dom.inputB.addEventListener('change', () => this._handleRGBChange());
            this.dom.inputA.addEventListener('change', e => this._handleAlphaChange(parseInt(e.target.value, 10)));
            this.dom.inputHex.addEventListener('change', e => this._handleHexChange(e.target.value));

            this.dom.nativePickerBtn.addEventListener('click', () => this.dom.nativeColorInput.click());
            this.dom.nativeColorInput.addEventListener('input', e => this._handleHexChange(e.target.value));

            this.dom.colorPicker.addEventListener('mousedown', e => this._handleSaturationValueDrag(e));
            this.dom.hueSlider.addEventListener('mousedown', e => this._handleSliderDrag(this.dom.hueSlider, percent => this._handleHueChange(percent * 3.6), e));
            this.dom.alphaSlider.addEventListener('mousedown', e => this._handleSliderDrag(this.dom.alphaSlider, percent => this._handleAlphaChange(percent), e));
            this.dom.lightnessSlider.addEventListener('mousedown', e => this._handleSliderDrag(this.dom.lightnessSlider, percent => this._handleLightnessChange(percent), e));
        }

        _handleRGBChange() {
            const newColor = {
                r: parseInt(this.dom.inputR.value, 10),
                g: parseInt(this.dom.inputG.value, 10),
                b: parseInt(this.dom.inputB.value, 10)
            };
            this._notifyChange(newColor);
        }

        _handleAlphaChange(percent) {
            this._notifyChange({ a: percent / 100 });
        }
        
        _handleHexChange(hexValue) {
            this._notifyChange(window.GradiantTools.hexToRgb(hexValue));
        }
        
        _handleHueChange(newHue) {
            const newColor = window.GradiantTools.hsvToRgb(newHue, this.hsv.s, this.hsv.v);
            this._notifyChange(newColor);
        }

        _handleLightnessChange(percent) {
            let newS = (percent <= 50) ? percent * 2 : 100;
            let newV = (percent <= 50) ? 100 : 100 - ((percent - 50) * 2);
            const newColor = window.GradiantTools.hsvToRgb(this.hsv.h, newS, newV);
            this._notifyChange(newColor);
        }
        
        _handleSaturationValueDrag(e) {
            const onMouseMove = (moveEvent) => {
                const rect = this.dom.colorPicker.getBoundingClientRect();
                let s = Math.max(0, Math.min(100, (moveEvent.clientX - rect.left) / rect.width * 100));
                let v = Math.max(0, Math.min(100, 100 - (moveEvent.clientY - rect.top) / rect.height * 100));
                const newColor = window.GradiantTools.hsvToRgb(this.hsv.h, s, v);
                this._notifyChange(newColor);
            };
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onMouseMove), { once: true });
            onMouseMove(e);
        }

        _handleSliderDrag(slider, callback, e) {
            const onMouseMove = (moveEvent) => {
                const rect = slider.getBoundingClientRect();
                let percent = (moveEvent.clientX - rect.left) / rect.width * 100;
                percent = Math.max(0, Math.min(100, percent));
                callback(percent);
            };
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onMouseMove), { once: true });
            
            const initialRect = slider.getBoundingClientRect();
            let initialPercent = (e.clientX - initialRect.left) / initialRect.width * 100;
            callback(Math.max(0, Math.min(100, initialPercent)));
        }

        _notifyChange(newColorData) {
            const event = new CustomEvent('colorChange', {
                detail: { color: { ...this.color, ...newColorData } },
                bubbles: true,
                cancelable: true
            });
            // Se dispara el evento desde un elemento padre común para que app.js lo escuche.
            document.querySelector('.gradient-generator').dispatchEvent(event);
        }
    }

    window.GradiantTools.ColorPicker = ColorPicker;
})();