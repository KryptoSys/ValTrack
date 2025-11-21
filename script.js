/**
 * EXOHUB VALORANT BUNDLE TRACKER
 * Clean production-ready frontend
 */

// ========================================
// CLEAR OLD DATA
// ========================================

// Clear any old localStorage from previous versions
localStorage.clear();
sessionStorage.clear();

// ========================================
// CONFIGURATION
// ========================================

const API_BASE = 'https://valorantorderservice.rydergaming124.workers.dev';

// ========================================
// UTILITY FUNCTIONS
// ========================================

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active-page'));
  document.getElementById(pageId).classList.add('active-page');
}

// ========================================
// API FUNCTIONS
// ========================================

async function fetchOrder(orderId) {
  try {
    const url = `${API_BASE}/order?id=${encodeURIComponent(orderId)}`;
    console.log('[API] Fetching order from:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    console.log('[API] Response status:', response.status);
    console.log('[API] Response headers:', response.headers);
    
    if (!response.ok) {
      console.error('[API] Error: Response not OK, status:', response.status);
      return null;
    }
    
    const text = await response.text();
    console.log('[API] Raw response text:', text);
    
    const data = JSON.parse(text);
    console.log('[API] Parsed order data:', data);
    console.log('[API] Data keys:', Object.keys(data));
    
    // Check if response is empty object {} (invalid order)
    if (Object.keys(data).length === 0) {
      console.log('[API] Empty response - order not found');
      return null;
    }
    
    return data;
    
  } catch (error) {
    console.error('[API] Error details:', error);
    console.error('[API] Error message:', error.message);
    console.error('[API] Error stack:', error.stack);
    return null;
  }
}

// ========================================
// STATUS MAPPING
// ========================================

function getOrderSteps(status) {
  const statusMap = {
    'Order placed': 1,
    'Paid': 2,
    'Prepared': 3,
    'Delivering': 4,
    'Completed': 5
  };
  
  return statusMap[status] || 1;
}

// ========================================
// TRACKING FORM
// ========================================

document.getElementById('trackingForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const orderCode = document.getElementById('orderCodeInput').value.trim();
  const loadingContainer = document.getElementById('loadingContainer');
  const errorMessage = document.getElementById('errorMessage');
  
  if (!orderCode) {
    errorMessage.textContent = 'Please enter an order code.';
    errorMessage.classList.add('active');
    return;
  }
  
  console.log('[TRACKING] Order Code:', orderCode);
  
  // Hide error message
  errorMessage.classList.remove('active');
  
  // Show loading animation
  loadingContainer.classList.add('active');
  
  // Fetch order from API
  const order = await fetchOrder(orderCode);
  
  loadingContainer.classList.remove('active');
  
  if (order) {
    console.log('[TRACKING] Order found, displaying...');
    viewOrder(order);
  } else {
    console.log('[TRACKING] Order not found');
    errorMessage.textContent = 'Order not found. Please check your code and try again.';
    errorMessage.classList.add('active');
  }
});

// ========================================
// VIEW ORDER
// ========================================

function viewOrder(order) {
  if (!order) return;

  // Define all possible steps
  const allSteps = [
    "Ordered and Payment",
    "Account Slotted",
    "Adding Friend",
    "Waiting 7 Days",
    "User Received"
];

  // Get current step based on status
  const currentStep = getOrderSteps(order.status);

  const viewPage = document.getElementById('orderViewPage');
  viewPage.innerHTML = `
    <div class="order-container">
      <button class="refresh-button" onclick="refreshOrder('${escapeHtml(order.order_id)}')" title="Refresh Status">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
        </svg>
      </button>
      <div class="order-header">
        <div class="order-title">Valorant Bundle Order</div>
        <div class="order-subtitle">${escapeHtml(order.item)}</div>
        <div class="order-server">APAC Server Connected</div>
      </div>

      <div class="progress-section">
        <div class="progress-bar" id="stepsContainer"></div>
      </div>

      <div class="account-info">
        <h3>Order Information</h3>
        <div class="info-row">
          <span class="info-label">Order ID:</span>
          <span class="info-value">${escapeHtml(order.order_id)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Status:</span>
          <span class="info-value">
            ${escapeHtml(allSteps[getOrderSteps(order.status) - 1])}
          </span>
        </div>
        <div class="info-row">
          <span class="info-label">Riot Account:</span>
          <span class="info-value">${escapeHtml(order.riot_id)}</span>
        </div>
      </div>

      <button class="back-button" onclick="backToTracking()">← Track Another Order</button>
    </div>
  `;

  // Render progress steps
  const stepsContainer = viewPage.querySelector('#stepsContainer');
  allSteps.forEach((stepText, idx) => {
    const stepDiv = document.createElement('div');
    stepDiv.classList.add('step');
    
    if (idx < currentStep - 1) stepDiv.classList.add('completed');
    if (idx === currentStep - 1) stepDiv.classList.add('active');

    const circle = document.createElement('div');
    circle.classList.add('circle');
    circle.textContent = idx + 1;

    const textDiv = document.createElement('div');
    textDiv.classList.add('step-text');
    textDiv.textContent = stepText;

    stepDiv.appendChild(circle);
    stepDiv.appendChild(textDiv);
    stepsContainer.appendChild(stepDiv);
  });

  showPage('orderViewPage');
}

// ========================================
// BACK TO TRACKING
// ========================================

function backToTracking() {
  document.getElementById('orderCodeInput').value = '';
  document.getElementById('errorMessage').classList.remove('active');
  showPage('trackingPage');
}

// ========================================
// SECURITY: HTML ESCAPE
// ========================================

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
