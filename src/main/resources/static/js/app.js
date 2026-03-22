document.addEventListener('DOMContentLoaded', () => {
    const orderForm = document.getElementById('orderForm');
    
    // Elements
    const pendingQueue = document.getElementById('pendingQueue');
    const preparingQueue = document.getElementById('preparingQueue');
    const readyQueue = document.getElementById('readyQueue');
    
    const pendingCount = document.getElementById('pendingCount');
    const preparingCount = document.getElementById('preparingCount');
    const readyCount = document.getElementById('readyCount');

    // Fetch initial queue
    fetchQueue();

    // Poll every 5 seconds for updates
    setInterval(fetchQueue, 5000);

    orderForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const customerName = document.getElementById('customerName').value;
        const items = document.getElementById('items').value;
        const priority = document.getElementById('priority').value;

        const submitBtn = orderForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerText;
        submitBtn.innerText = 'Submitting...';
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    customerName,
                    items,
                    priority
                })
            });

            if (response.ok) {
                orderForm.reset();
                document.getElementById('customerName').focus();
                fetchQueue();
            } else {
                alert('Failed to place order.');
            }
        } catch (error) {
            console.error('Error placing order:', error);
            alert('Connection error.');
        } finally {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        }
    });

    async function fetchQueue() {
        try {
            const response = await fetch('/api/orders/queue');
            if (response.ok) {
                const orders = await response.json();
                renderQueue(orders);
            }
        } catch (error) {
            console.error('Error fetching queue:', error);
        }
    }

    function renderQueue(orders) {
        // Clear columns
        pendingQueue.innerHTML = '';
        preparingQueue.innerHTML = '';
        readyQueue.innerHTML = '';

        let counts = { PENDING: 0, PREPARING: 0, READY: 0 };

        orders.forEach(order => {
            const card = createOrderCard(order);
            if (order.status === 'PENDING') {
                pendingQueue.appendChild(card);
                counts.PENDING++;
            } else if (order.status === 'PREPARING') {
                preparingQueue.appendChild(card);
                counts.PREPARING++;
            } else if (order.status === 'READY') {
                readyQueue.appendChild(card);
                counts.READY++;
            }
        });

        pendingCount.innerText = counts.PENDING;
        preparingCount.innerText = counts.PREPARING;
        readyCount.innerText = counts.READY;
    }

    function createOrderCard(order) {
        const div = document.createElement('div');
        div.className = `order-card priority-${order.priority}`;
        
        // Define buttons based on status
        let actionsHtml = '';
        if (order.status === 'PENDING') {
            actionsHtml = `
                <button class="btn-action primary-action" onclick="updateStatus(${order.id}, 'PREPARING')">Start Prep</button>
                <button class="btn-action danger-action" onclick="deleteOrder(${order.id})">Cancel</button>
            `;
        } else if (order.status === 'PREPARING') {
            actionsHtml = `
                <button class="btn-action success-action" onclick="updateStatus(${order.id}, 'READY')">Mark Ready</button>
                 <button class="btn-action" onclick="updateStatus(${order.id}, 'PENDING')">Back</button>
            `;
        } else if (order.status === 'READY') {
            actionsHtml = `
                <button class="btn-action success-action" onclick="deleteOrder(${order.id})">Deliver</button>
                 <button class="btn-action" onclick="updateStatus(${order.id}, 'PREPARING')">Back</button>
            `;
        }

        const date = new Date(order.createdAt);
        const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        div.innerHTML = `
            <div class="order-header">
                <span class="order-id">#${order.id} &bull; ${timeString}</span>
                <span class="order-priority">${order.priority === 'HIGH' ? 'VIP' : 'REGULAR'}</span>
            </div>
            <div class="order-customer">${escapeHtml(order.customerName)}</div>
            <div class="order-items">${escapeHtml(order.items)}</div>
            <div class="order-actions">
                ${actionsHtml}
            </div>
        `;
        return div;
    }

    // Assign globally to be accessible from inline onclick
    window.updateStatus = async function(id, status) {
        try {
            const response = await fetch(`/api/orders/${id}/status?status=${status}`, {
                method: 'PUT'
            });
            if(response.ok) {
                fetchQueue();
            }
        } catch(error) {
            console.error('Error updating status', error);
        }
    };

    window.deleteOrder = async function(id) {
        try {
            const response = await fetch(`/api/orders/${id}`, {
                method: 'DELETE'
            });
            if(response.ok) {
                fetchQueue();
            }
        } catch(error) {
            console.error('Error deleting order', error);
        }
    };

    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }
});
