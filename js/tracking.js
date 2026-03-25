
// GLV tracking.js - Client-side tracking logic
document.addEventListener('DOMContentLoaded', () => {
    const trackBtn = document.getElementById('track-btn');
    const inputField = document.getElementById('tracking-id-input');
    const trackingResult = document.getElementById('tracking-result');
    const errorMessage = document.getElementById('error-message');

    trackBtn.addEventListener('click', () => {
        const trackingId = inputField.value.trim().toUpperCase();
        if (!trackingId) return;

        // Search for parcel in sample data
        const parcel = window.goldData.parcels.find(p => p.id === trackingId);

        if (parcel) {
            displayParcel(parcel);
            errorMessage.style.display = 'none';
            trackingResult.style.display = 'block';
            
            // Show chat widget as requested
            if (typeof showChatWidget === 'function') {
                showChatWidget();
            }
        } else {
            trackingResult.style.display = 'none';
            errorMessage.style.display = 'block';
        }
    });

    // Support Enter key
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') trackBtn.click();
    });

    function displayParcel(parcel) {
        // Basic Info
        document.getElementById('res-tracking-id').textContent = parcel.id;
        document.getElementById('res-sender').textContent = parcel.sender;
        document.getElementById('res-receiver').textContent = parcel.receiver;
        document.getElementById('res-weight').textContent = parcel.weight;
        document.getElementById('res-destination').textContent = parcel.destination;
        document.getElementById('res-address').textContent = parcel.shippingAddress || 'Not Provided';
        document.getElementById('res-status-text').textContent = parcel.status;
        document.getElementById('res-admin-message').textContent = parcel.adminMessage;

        // Status Badge
        const badgeContainer = document.getElementById('status-badge-container');
        let badgeClass = 'status-processing';
        if (parcel.status === 'In Transit') badgeClass = 'status-transit';
        if (parcel.status === 'Held') badgeClass = 'status-held';
        if (parcel.status === 'Delivered') badgeClass = 'status-delivered';
        
        badgeContainer.innerHTML = `<span class="status-badge ${badgeClass}">${parcel.status}</span>`;

        // Timeline
        const timeline = document.getElementById('tracking-timeline');
        timeline.innerHTML = ''; // Clear previous

        parcel.history.forEach(item => {
            const timeItem = document.createElement('div');
            timeItem.className = 'timeline-item';
            timeItem.innerHTML = `
                <div class="timeline-date">${item.date} | ${item.location}</div>
                <div class="timeline-content">
                    <h5>${item.status}</h5>
                    <p>${item.detail}</p>
                </div>
            `;
            timeline.appendChild(timeItem);
        });
    }
});
