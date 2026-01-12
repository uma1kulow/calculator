class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForOperand = false;
        
        this.initEventListeners();
    }
    
    initEventListeners() {
        const buttons = document.querySelectorAll('.btn');
        
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleButtonClick(e.target);
                this.addPressEffect(e.target);
            });
        });
        
        // Поддержка клавиатуры
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
    }
    
    addPressEffect(button) {
        button.classList.add('btn-pressed');
        setTimeout(() => {
            button.classList.remove('btn-pressed');
        }, 200);
    }
    
    handleButtonClick(button) {
        const { action, number } = button.dataset;
        
        if (number !== undefined) {
            this.inputNumber(number);
        } else if (action) {
            this.handleAction(action);
        }
        
        this.updateDisplay();
    }
    
    handleKeyPress(e) {
        const key = e.key;
        
        if (key >= '0' && key <= '9') {
            this.inputNumber(key);
        } else if (key === '.') {
            this.handleAction('decimal');
        } else if (key === '+') {
            this.handleAction('add');
        } else if (key === '-') {
            this.handleAction('subtract');
        } else if (key === '*') {
            this.handleAction('multiply');
        } else if (key === '/') {
            e.preventDefault();
            this.handleAction('divide');
        } else if (key === '=' || key === 'Enter') {
            e.preventDefault();
            this.handleAction('equals');
        } else if (key === 'Escape' || key === 'c' || key === 'C') {
            this.handleAction('clear');
        } else if (key === 'Backspace') {
            this.handleAction('delete');
        } else if (key === '%') {
            this.handleAction('percent');
        }
        
        this.updateDisplay();
    }
    
    inputNumber(num) {
        if (this.waitingForOperand) {
            this.currentInput = num;
            this.waitingForOperand = false;
        } else {
            this.currentInput = this.currentInput === '0' ? num : this.currentInput + num;
        }
    }
    
    handleAction(action) {
        const current = parseFloat(this.currentInput);
        
        switch (action) {
            case 'clear':
                this.clear();
                break;
                
            case 'delete':
                this.delete();
                break;
                
            case 'decimal':
                this.inputDecimal();
                break;
                
            case 'percent':
                this.currentInput = (current / 100).toString();
                break;
                
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                this.handleOperator(action);
                break;
                
            case 'equals':
                this.calculate();
                break;
        }
    }
    
    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForOperand = false;
    }
    
    delete() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
    }
    
    inputDecimal() {
        if (this.waitingForOperand) {
            this.currentInput = '0.';
            this.waitingForOperand = false;
        } else if (this.currentInput.indexOf('.') === -1) {
            this.currentInput += '.';
        }
    }
    
    handleOperator(nextOperator) {
        const current = parseFloat(this.currentInput);
        
        if (this.previousInput === '') {
            this.previousInput = this.currentInput;
        } else if (this.operator) {
            const previous = parseFloat(this.previousInput);
            const result = this.performCalculation(previous, current, this.operator);
            
            this.currentInput = String(result);
            this.previousInput = this.currentInput;
        }
        
        this.waitingForOperand = true;
        this.operator = nextOperator;
    }
    
    calculate() {
        if (this.operator && this.previousInput !== '' && !this.waitingForOperand) {
            const current = parseFloat(this.currentInput);
            const previous = parseFloat(this.previousInput);
            const result = this.performCalculation(previous, current, this.operator);
            
            this.currentInput = String(result);
            this.previousInput = '';
            this.operator = null;
            this.waitingForOperand = true;
        }
    }
    
    performCalculation(first, second, operator) {
        switch (operator) {
            case 'add':
                return first + second;
            case 'subtract':
                return first - second;
            case 'multiply':
                return first * second;
            case 'divide':
                return second !== 0 ? first / second : 0;
            default:
                return second;
        }
    }
    
    formatNumber(num) {
        const parts = num.toString().split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return parts.join('.');
    }
    
    updateDisplay() {
        let displayValue = this.currentInput;
        
        // Ограничиваем длину отображения
        if (displayValue.length > 12) {
            const num = parseFloat(displayValue);
            if (num > 999999999999) {
                displayValue = num.toExponential(6);
            } else {
                displayValue = displayValue.substring(0, 12);
            }
        }
        
        // Форматируем число для лучшего отображения
        if (!isNaN(parseFloat(displayValue)) && isFinite(displayValue)) {
            displayValue = this.formatNumber(displayValue);
        }
        
        this.display.textContent = displayValue;
        this.display.classList.add('display-animate');
        
        setTimeout(() => {
            this.display.classList.remove('display-animate');
        }, 300);
    }
}

// Инициализация калькулятора
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
    
    // Добавляем дополнительные визуальные эффекты
    const calculator = document.querySelector('.calculator');
    
    // Эффект наклона при движении мыши
    calculator.addEventListener('mousemove', (e) => {
        const rect = calculator.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        calculator.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    });
    
    calculator.addEventListener('mouseleave', () => {
        calculator.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
    
    // Добавляем частицы для дополнительного эффекта
    createParticles();
});

function createParticles() {
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            pointer-events: none;
            z-index: -1;
        `;
        
        document.body.appendChild(particle);
        
        animateParticle(particle);
    }
}

function animateParticle(particle) {
    const startX = Math.random() * window.innerWidth;
    const startY = Math.random() * window.innerHeight;
    const endX = startX + (Math.random() - 0.5) * 200;
    const endY = startY + (Math.random() - 0.5) * 200;
    
    particle.style.left = startX + 'px';
    particle.style.top = startY + 'px';
    
    const animation = particle.animate([
        {
            transform: 'translate(0, 0) scale(0)',
            opacity: 0
        },
        {
            transform: `translate(${(endX - startX) / 2}px, ${(endY - startY) / 2}px) scale(1)`,
            opacity: 1
        },
        {
            transform: `translate(${endX - startX}px, ${endY - startY}px) scale(0)`,
            opacity: 0
        }
    ], {
        duration: 3000 + Math.random() * 2000,
        easing: 'ease-in-out'
    });
    
    animation.onfinish = () => {
        setTimeout(() => animateParticle(particle), Math.random() * 1000);
    };
}