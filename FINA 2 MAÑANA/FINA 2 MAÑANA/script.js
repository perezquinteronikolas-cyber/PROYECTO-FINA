let prevScrollpos = window.pageYOffset;
const miHeader = document.querySelector("header");
const initialHeaderHeight = miHeader.offsetHeight;
window.onscroll = function() {
    let currentScrollPos = window.pageYOffset;
    //console.log(initialHeaderHeight, currentScrollPos)
    // Se detecta si se ha hecho scroll hacia abajo
    if (prevScrollpos < currentScrollPos) {
        miHeader.classList.add("oculto");
    }else {miHeader.classList.remove("oculto");}    
    prevScrollpos = currentScrollPos;
}
esfera = document.querySelector("#esfera")
document.addEventListener("mousemove", (e)=>{
    esfera.style.left=(e.pageX-10)+"px"
    esfera.style.top=(e.pageY-10)+"px"
})
document.addEventListener('DOMContentLoaded', function() {
    const loanForm = document.getElementById('loan-form');
    const monthlyPaymentEl = document.getElementById('monthly-payment');
    const totalPaymentEl = document.getElementById('total-payment');
    const totalInterestEl = document.getElementById('total-interest');
    const amortizationContainer = document.getElementById('amortization-container');
    const amortizationBody = document.getElementById('amortization-body');
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    let amortizationChart = null;
    
    // Configurar pestañas
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            
            // Remover clase active de todas las pestañas y contenidos
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(tc => tc.classList.remove('active'));
            
            // Agregar clase active a la pestaña y contenido seleccionados
            tab.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
    
    // Calcular préstamo al cargar la página
    calculateLoan();
    
    // Calcular préstamo cuando se envía el formulario
    loanForm.addEventListener('submit', function(e) {
        e.preventDefault();
        calculateLoan();
    });
    
    // Calcular préstamo cuando cambian los valores
    document.getElementById('loan-amount').addEventListener('input', calculateLoan);
    document.getElementById('interest-rate').addEventListener('input', calculateLoan);
    document.getElementById('loan-term').addEventListener('input', calculateLoan);
    
    function calculateLoan() {
        // Obtener valores del formulario
        const loanAmount = parseFloat(document.getElementById('loan-amount').value);
        const annualInterestRate = parseFloat(document.getElementById('interest-rate').value);
        const loanTermMonths = parseInt(document.getElementById('loan-term').value);
        
        // Validar entradas
        if (isNaN(loanAmount) || isNaN(annualInterestRate) || isNaN(loanTermMonths) ||
            loanAmount <= 0 || annualInterestRate <= 0 || loanTermMonths <= 0) {
            return;
        }
        
        // Calcular tasa de interés mensual
        const monthlyInterestRate = (annualInterestRate / 100) / 12;
        
        // Calcular pago mensual usando la fórmula de amortización
        const monthlyPayment = loanAmount * 
            (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, loanTermMonths)) / 
            (Math.pow(1 + monthlyInterestRate, loanTermMonths) - 1);
        
        // Calcular total a pagar y total de intereses
        const totalPayment = monthlyPayment * loanTermMonths;
        const totalInterest = totalPayment - loanAmount;
        
        // Mostrar resultados
        monthlyPaymentEl.textContent = formatCurrency(monthlyPayment);
        totalPaymentEl.textContent = formatCurrency(totalPayment);
        totalInterestEl.textContent = formatCurrency(totalInterest);
        
        // Generar tabla de amortización
        const amortizationData = generateAmortizationTable(loanAmount, annualInterestRate, loanTermMonths, monthlyPayment);
        
        // Generar gráfico de amortización
        generateAmortizationChart(amortizationData);
        
        // Mostrar tabla de amortización
        amortizationContainer.style.display = 'block';
    }
    
    function generateAmortizationTable(loanAmount, annualInterestRate, loanTermMonths, monthlyPayment) {
        // Limpiar tabla existente
        amortizationBody.innerHTML = '';
        
        const monthlyInterestRate = (annualInterestRate / 100) / 12;
        let remainingBalance = loanAmount;
        const amortizationData = [];
        
        // Generar filas para cada mes
        for (let month = 1; month <= loanTermMonths; month++) {
            // Calcular interés del mes
            const interestPayment = remainingBalance * monthlyInterestRate;
            
            // Calcular pago a principal
            const principalPayment = monthlyPayment - interestPayment;
            
            // Actualizar saldo restante
            remainingBalance -= principalPayment;
            
            // Asegurarse de que el saldo restante no sea negativo
            if (remainingBalance < 0) {
                remainingBalance = 0;
            }
            
            // Guardar datos para el gráfico
            amortizationData.push({
                month: month,
                principal: principalPayment,
                interest: interestPayment,
                balance: remainingBalance
            });
            
            // Crear fila de la tabla
            const row = document.createElement('tr');
            
            // Añadir celdas
            row.innerHTML = `
                <td>${month}</td>
                <td>${formatCurrency(monthlyPayment)}</td>
                <td>${formatCurrency(principalPayment)}</td>
                <td>${formatCurrency(interestPayment)}</td>
                <td>${formatCurrency(remainingBalance)}</td>
            `;
            
            // Añadir fila a la tabla
            amortizationBody.appendChild(row);
        }
        
        return amortizationData;
    }
    
    function generateAmortizationChart(amortizationData) {
        const ctx = document.getElementById('amortization-chart').getContext('2d');
        
        // Destruir gráfico anterior si existe
        if (amortizationChart) {
            amortizationChart.destroy();
        }
        
        // Preparar datos para el gráfico
        const months = amortizationData.map(item => `Mes ${item.month}`);
        const principalData = amortizationData.map(item => item.principal);
        const interestData = amortizationData.map(item => item.interest);
        const balanceData = amortizationData.map(item => item.balance);
        
        // Crear nuevo gráfico
        amortizationChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Principal',
                        data: principalData,
                        backgroundColor: 'rgba(142, 68, 173, 0.7)',
                        borderColor: 'rgba(142, 68, 173, 1)',
                        borderWidth: 1
                    },
                    {
                        label: 'Interés',
                        data: interestData,
                        backgroundColor: 'rgba(232, 67, 147, 0.7)',
                        borderColor: 'rgba(232, 67, 147, 1)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Distribución de Pagos: Principal vs Interés',
                        font: {
                            size: 16
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                label += formatCurrency(context.parsed.y);
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                        title: {
                            display: true,
                            text: 'Meses'
                        }
                    },
                    y: {
                        stacked: true,
                        title: {
                            display: true,
                            text: 'Monto ($)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }
    
    function formatCurrency(amount) {
        return '$' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    }
});