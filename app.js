// HR Analytics Calculator JavaScript - Final Version

class HRCalculator {
    constructor() {
        this.initElements();
        this.bindEvents();
        this.results = {
            vacancyIdleCost: 0,
            recruiterSavings: 0,
            operationalSavings: 0,
            totalSavingsPerVacancy: 0,
            yearlyEconomics: 0
        };
        console.log('HR Calculator initialized');
    }

    initElements() {
        // Input fields
        this.inputs = {
            salary: document.getElementById('salary'),
            currentDays: document.getElementById('headerDaysCount'), // Теперь берем из заголовка
            recruiterSalary: document.getElementById('recruiterSalary'),
            operationalCosts: document.getElementById('operationalCosts'),
            vacanciesCount: document.getElementById('vacanciesCount') // Оставляем оригинальное поле
        };

        // Display elements
        this.displays = {
            currentDaysDisplay: document.getElementById('currentDaysDisplay'),
            aiDaysDisplay: document.getElementById('aiDaysDisplay'),
            currentHoursDisplay: document.getElementById('currentHoursDisplay'),
            aiHoursDisplay: document.getElementById('aiHoursDisplay'),
            vacancyIdleCostDisplay: document.getElementById('vacancyIdleCostDisplay'),
            recruiterSavingsDisplay: document.getElementById('recruiterSavingsDisplay'),
            operationalSavingsDisplay: document.getElementById('operationalSavingsDisplay'),
            headerVacancyCount: document.getElementById('headerVacancyCount'),
            headerDaysCount: document.getElementById('headerDaysCount')
        };

        // UI elements
        this.calculateBtn = document.getElementById('calculateBtn');
        this.resultsCard = document.getElementById('results');
        this.savingsPerVacancyEl = document.getElementById('savingsPerVacancy');
        this.yearlyEconomicsEl = document.getElementById('yearlyEconomics');

        // Verify all elements exist
        const missingElements = [];
        Object.entries(this.inputs).forEach(([key, element]) => {
            if (!element) missingElements.push(key);
        });
        
        Object.entries(this.displays).forEach(([key, element]) => {
            if (!element) missingElements.push(key);
        });
        
        if (missingElements.length > 0) {
            console.error('Missing elements:', missingElements);
        }

        if (!this.calculateBtn) console.error('Calculate button not found');
        if (!this.resultsCard) console.error('Results card not found');
        if (!this.savingsPerVacancyEl) console.error('Savings per vacancy element not found');
        if (!this.yearlyEconomicsEl) console.error('Yearly economics element not found');
    }

    bindEvents() {
        // Calculate button click
        if (this.calculateBtn) {
            this.calculateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleCalculate();
            });
        }

        // Real-time recalculation for vacancy count
        if (this.inputs.vacanciesCount) {
            this.inputs.vacanciesCount.addEventListener('input', () => {
                if (this.results.totalSavingsPerVacancy > 0) {
                    this.updateYearlyEconomics();
                }
            });
        }

        // Real-time updates for display elements
        if (this.inputs.currentDays) {
            this.inputs.currentDays.addEventListener('input', () => {
                this.updateDisplayElements();
            });
        }

        // Real-time updates for vacancy count
        if (this.inputs.vacanciesCount) {
            this.inputs.vacanciesCount.addEventListener('input', () => {
                this.updateYearlyEconomics();
            });
        }

        // Real-time updates for recruiter salary
        if (this.inputs.recruiterSalary) {
            this.inputs.recruiterSalary.addEventListener('input', () => {
                this.performCalculations();
                this.updateDisplaySavings();
            });
        }

        // Real-time updates for operational costs
        if (this.inputs.operationalCosts) {
            this.inputs.operationalCosts.addEventListener('input', () => {
                this.performCalculations();
                this.updateDisplaySavings();
            });
        }

        // Real-time updates for salary (affects vacancy idle cost)
        if (this.inputs.salary) {
            this.inputs.salary.addEventListener('input', () => {
                this.performCalculations();
                this.updateDisplaySavings();
            });
        }

        // Input change handlers
        Object.entries(this.inputs).forEach(([key, input]) => {
            if (input) {
                input.addEventListener('input', (e) => this.handleInputChange(e.target));
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        this.handleCalculate();
                    }
                });
                
                // Format salary inputs with thousands separators
                if (key === 'salary' || key === 'recruiterSalary' || key === 'operationalCosts') {
                    input.addEventListener('blur', (e) => {
                        const value = this.getInputValue(key);
                        if (value > 0) {
                            e.target.value = this.formatInputValue(value);
                        }
                    });
                }
            }
        });
    }

    handleInputChange(input) {
        // Basic input sanitization
        if (input.type === 'number') {
            const value = input.value;
            // Remove non-numeric characters except decimal point
            const cleaned = value.replace(/[^\d.,]/g, '');
            if (cleaned !== value) {
                input.value = cleaned;
            }
        } else if (input.type === 'text' && (input.id === 'salary' || input.id === 'recruiterSalary' || input.id === 'operationalCosts')) {
            // Allow only digits and spaces for salary inputs
            const value = input.value;
            const cleaned = value.replace(/[^\d\s]/g, '');
            if (cleaned !== value) {
                input.value = cleaned;
            }
        }
    }

    getInputValue(inputName) {
        const input = this.inputs[inputName];
        if (!input) {
            console.error(`Input ${inputName} not found`);
            return 0;
        }
        
        const rawValue = input.value.replace(/\s|,/g, '');
        const value = parseFloat(rawValue) || 0;
        return Math.max(0, value);
    }

    formatInputValue(value) {
        return new Intl.NumberFormat('ru-RU').format(value);
    }

    formatNumber(number) {
        return new Intl.NumberFormat('ru-RU').format(Math.round(number));
    }

    formatCurrency(number) {
        return `${this.formatNumber(number)} ₽`;
    }

    calculateVacancyIdleCost() {
        const salary = this.getInputValue('salary');
        const currentDays = this.getInputValue('currentDays');
        
        // КАЙ сокращает время найма на 70%
        const aiDays = Math.round(currentDays * 0.3);
        const profitCoeff = 1.2; // Хардкод коэффициент

        // Formula: (salary / 22) × (currentDays - aiDays) × profitCoeff
        const dailySalary = salary / 22;
        const daysSaved = Math.max(0, currentDays - aiDays);
        return dailySalary * daysSaved * profitCoeff;
    }

    calculateRecruiterSavings() {
        const recruiterSalary = this.getInputValue('recruiterSalary');
        const currentDays = this.getInputValue('currentDays');
        
        // Базовые параметры
        const workHours = 176; // Рабочих часов в месяце
        const hoursPerDay = 8; // Часов в рабочем дне
        
        // Расчет часов на вакансию на основе времени найма
        const currentHours = currentDays * hoursPerDay;
        const aiHours = Math.round(currentHours * 0.3); // КАЙ сокращает на 70%

        if (workHours === 0) return 0;

        // Formula: (recruiterSalary / workHours) × (currentHours - aiHours)
        const hourlyRate = recruiterSalary / workHours;
        const hoursSaved = Math.max(0, currentHours - aiHours);
        return hourlyRate * hoursSaved;
    }

    calculateOperationalSavings() {
        const operationalCosts = this.getInputValue('operationalCosts');
        
        // КАЙ снижает операционные расходы на 99%
        // Показываем экономию (99% от исходной суммы)
        const savingsRate = 0.01;
        return operationalCosts * savingsRate;
    }

    performCalculations() {
        try {
            this.results.vacancyIdleCost = this.calculateVacancyIdleCost();
            this.results.recruiterSavings = this.calculateRecruiterSavings();
            this.results.operationalSavings = this.calculateOperationalSavings();
            this.results.totalSavingsPerVacancy = 
                this.results.vacancyIdleCost + 
                this.results.recruiterSavings + 
                this.results.operationalSavings;
            
            this.updateYearlyEconomics();
            
            console.log('Calculations completed:', this.results);
            return true;
        } catch (error) {
            console.error('Calculation error:', error);
            return false;
        }
    }

    updateDisplayElements() {
        const currentDays = this.getInputValue('currentDays');
        const aiDays = Math.round(currentDays * 0.3);
        const currentHours = currentDays * 8;
        const aiHours = Math.round(currentHours * 0.3);
        
        // Обновляем отображаемые значения
        if (this.displays.currentDaysDisplay) {
            this.displays.currentDaysDisplay.textContent = currentDays;
        }
        if (this.displays.aiDaysDisplay) {
            this.displays.aiDaysDisplay.textContent = aiDays;
        }
        if (this.displays.currentHoursDisplay) {
            this.displays.currentHoursDisplay.textContent = currentHours;
        }
        if (this.displays.aiHoursDisplay) {
            this.displays.aiHoursDisplay.textContent = aiHours;
        }
        
        // Заголовок теперь обновляется автоматически через input поля
        
        // Пересчитываем и обновляем экономию
        this.performCalculations();
        this.updateDisplaySavings();
    }


    updateDisplaySavings() {
        if (this.displays.vacancyIdleCostDisplay) {
            this.displays.vacancyIdleCostDisplay.textContent = this.formatNumber(this.results.vacancyIdleCost);
        }
        if (this.displays.recruiterSavingsDisplay) {
            this.displays.recruiterSavingsDisplay.textContent = this.formatNumber(this.results.recruiterSavings);
        }
        if (this.displays.operationalSavingsDisplay) {
            this.displays.operationalSavingsDisplay.textContent = this.formatNumber(this.results.operationalSavings);
        }
    }

    updateYearlyEconomics() {
        const vacanciesCount = this.getInputValue('vacanciesCount');
        this.results.yearlyEconomics = this.results.totalSavingsPerVacancy * vacanciesCount;
        this.updateResults();
    }

    updateResults() {
        if (this.savingsPerVacancyEl) {
            this.savingsPerVacancyEl.textContent = this.formatCurrency(this.results.totalSavingsPerVacancy);
        }
        
        if (this.yearlyEconomicsEl) {
            this.yearlyEconomicsEl.textContent = this.formatCurrency(this.results.yearlyEconomics);
        }
    }

    showResults() {
        if (!this.resultsCard) {
            console.error('Results card not found');
            return;
        }

        // Show results card
        this.resultsCard.style.display = 'block';
        this.resultsCard.classList.remove('hidden');
        
        // Add success animation
        setTimeout(() => {
            this.resultsCard.classList.add('success-pulse');
            setTimeout(() => {
                this.resultsCard.classList.remove('success-pulse');
            }, 600);
        }, 100);

        // Scroll to results
        setTimeout(() => {
            this.resultsCard.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }, 300);
    }

    async handleCalculate() {
        console.log('Starting calculation...');
        
        // Add loading state
        if (this.calculateBtn) {
            this.calculateBtn.classList.add('calculating');
            this.calculateBtn.textContent = '⏳ Рассчитываем...';
            this.calculateBtn.disabled = true;
        }

        // Simulate calculation time for better UX
        await new Promise(resolve => setTimeout(resolve, 500));

        try {
            // Validate inputs first
            const validationResult = this.validateAllInputs();
            if (!validationResult.valid) {
                this.showError(validationResult.message);
                return;
            }

            // Perform calculations
            const success = this.performCalculations();
            if (!success) {
                this.showError('Произошла ошибка при расчете. Проверьте введенные данные.');
                return;
            }

            // Update UI
            this.updateResults();
            this.showResults();

            // Success feedback
            if (this.calculateBtn) {
                this.calculateBtn.textContent = '✅ Расчет завершен';
                setTimeout(() => {
                    this.calculateBtn.textContent = '🚀 Пересчитать выгоду с КАЙ';
                }, 2000);
            }

        } catch (error) {
            console.error('Calculation error:', error);
            this.showError('Произошла ошибка при расчете. Попробуйте еще раз.');
        } finally {
            // Remove loading state
            if (this.calculateBtn) {
                this.calculateBtn.classList.remove('calculating');
                this.calculateBtn.disabled = false;
            }
        }
    }

    validateAllInputs() {
        // Check required fields
        const requiredFields = [
            { field: 'salary', name: 'Зарплата сотрудника', min: 1000 },
            { field: 'currentDays', name: 'Текущее время найма', min: 1 },
            { field: 'recruiterSalary', name: 'Зарплата рекрутера', min: 1000 },
            { field: 'operationalCosts', name: 'Операционные расходы', min: 0 },
            { field: 'vacanciesCount', name: 'Количество вакансий в год', min: 1 }
        ];

        for (const { field, name, min } of requiredFields) {
            const value = this.getInputValue(field);
            if (value < min) {
                return { 
                    valid: false, 
                    message: `${name} должно быть не менее ${min === 1 ? '1' : min}` 
                };
            }
        }

        return { valid: true };
    }

    showError(message) {
        // Remove existing error messages
        const existingErrors = document.querySelectorAll('.error-message');
        existingErrors.forEach(error => error.remove());

        // Create error message element
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;

        // Add to DOM
        document.body.appendChild(errorDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv && errorDiv.parentNode) {
                errorDiv.style.animation = 'errorSlideOut 0.3s ease-in forwards';
                setTimeout(() => {
                    if (errorDiv.parentNode) {
                        errorDiv.remove();
                    }
                }, 300);
            }
        }, 5000);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing calculator...');
    
    // Small delay to ensure all elements are rendered
    setTimeout(() => {
        window.hrCalculator = new HRCalculator();
        
        // Initialize display elements
        window.hrCalculator.updateDisplayElements();
        
        // Add welcome animation to cards
        const cards = document.querySelectorAll('.calculation-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.transition = 'all 0.5s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 150);
        });
    }, 100);
});