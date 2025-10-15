// Constants
const FUEL_PRICES = {
  petrol: 100, // ₹ per liter
  diesel: 90,
};
const PAYMENT_SUCCESS_RATE = 0.9; // 90%

// UI Agent: handles DOM updates
const uiAgent = (() => {
  const statusEl = document.getElementById('status');
  const meterFillEl = document.getElementById('meterFill');
  const meterLitersEl = document.getElementById('meterLiters');
  const meterRupeesEl = document.getElementById('meterRupees');

  function addStatus(agent, message, isError = false) {
    const row = document.createElement('div');
    row.className = 'status__row';
    const chip = document.createElement('span');
    chip.className = 'status__chip';
    chip.textContent = agent;

    const text = document.createElement('span');
    text.className = 'status__text' + (isError ? ' status__error' : '');
    text.textContent = message;

    row.appendChild(chip);
    row.appendChild(text);
    statusEl.appendChild(row);
    statusEl.scrollTop = statusEl.scrollHeight;
  }

  function clearStatus() {
    statusEl.innerHTML = '';
  }

  function resetMeter() {
    meterFillEl.style.width = '0%';
    meterLitersEl.textContent = '0.00 L';
    meterRupeesEl.textContent = '₹0';
  }

  function updateMeterProgress(percent, liters, rupees) {
    meterFillEl.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    if (typeof liters === 'number') {
      meterLitersEl.textContent = `${liters.toFixed(2)} L`;
    }
    if (typeof rupees === 'number') {
      meterRupeesEl.textContent = `₹${Math.round(rupees)}`;
    }
  }

  function setLoadingState(isLoading) {
    const startBtn = document.getElementById('startBtn');
    const clearBtn = document.getElementById('clearBtn');
    startBtn.disabled = isLoading;
    clearBtn.disabled = isLoading;
    startBtn.textContent = isLoading ? 'Running…' : 'Start Pump';
  }

  return { addStatus, clearStatus, resetMeter, updateMeterProgress, setLoadingState };
})();

// Utility delay
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Fuel Dispenser Agent
async function fuelDispenserAgent({ fuelType, amount }) {
  const pricePerLiter = FUEL_PRICES[fuelType];
  const targetLiters = amount / pricePerLiter;

  uiAgent.addStatus('Fuel Agent', `Starting fueling: ${fuelType.toUpperCase()} at ₹${pricePerLiter}/L`);

  const steps = 40; // smoothness of animation
  for (let i = 1; i <= steps; i += 1) {
    const progress = i / steps;
    const currentLiters = targetLiters * progress;
    const currentRupees = amount * progress;
    uiAgent.updateMeterProgress(progress * 100, currentLiters, currentRupees);
    if (i % 5 === 0) {
      uiAgent.addStatus('Fuel Agent', `Dispensed ${currentLiters.toFixed(2)} L (₹${Math.round(currentRupees)})`);
    }
    await delay(80 + Math.random() * 40); // variable pace for realism
  }

  uiAgent.addStatus('Fuel Agent', `Fueling complete: ${targetLiters.toFixed(2)} L for ₹${Math.round(amount)}`);
  return { liters: targetLiters, rupees: amount };
}

// Payment Handler Agent
async function paymentHandlerAgent({ amount }) {
  uiAgent.addStatus('Payment Agent', 'Processing payment …');
  await delay(600 + Math.random() * 600);

  const success = Math.random() < PAYMENT_SUCCESS_RATE;
  if (success) {
    uiAgent.addStatus('Payment Agent', `Payment successful: ₹${Math.round(amount)}`);
    return { success: true };
  }
  uiAgent.addStatus('Payment Agent', 'Payment failed. Please retry.', true);
  return { success: false, error: 'Payment failed' };
}

// Master Agent: orchestrates the flow
async function masterAgent({ fuelType, amount }) {
  try {
    uiAgent.setLoadingState(true);
    uiAgent.clearStatus();
    uiAgent.resetMeter();

    uiAgent.addStatus('Master', 'Starting simulation …');

    // Input validation
    if (!['petrol', 'diesel'].includes(fuelType)) {
      uiAgent.addStatus('Master', 'Invalid fuel type selected.', true);
      return;
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      uiAgent.addStatus('Master', 'Please enter a valid amount (> 0).', true);
      return;
    }

    // Fueling
    const fuelingResult = await fuelDispenserAgent({ fuelType, amount: numericAmount });

    // Payment
    const paymentResult = await paymentHandlerAgent({ amount: fuelingResult.rupees });
    if (!paymentResult.success) {
      uiAgent.addStatus('Master', 'Simulation ended with payment failure.', true);
      return;
    }

    uiAgent.addStatus('Master', 'Simulation complete. Thank you!');
  } catch (error) {
    uiAgent.addStatus('System', 'Unexpected error occurred. Check console.', true);
    // eslint-disable-next-line no-console
    console.error(error);
  } finally {
    uiAgent.setLoadingState(false);
  }
}

// Wire up UI
function setupEventHandlers() {
  const startBtn = document.getElementById('startBtn');
  const clearBtn = document.getElementById('clearBtn');
  startBtn.addEventListener('click', () => {
    const fuelType = document.getElementById('fuelType').value;
    const amount = document.getElementById('amount').value;
    masterAgent({ fuelType, amount });
  });
  clearBtn.addEventListener('click', () => {
    uiAgent.clearStatus();
    uiAgent.resetMeter();
  });
}

window.addEventListener('DOMContentLoaded', setupEventHandlers);
