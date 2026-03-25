
// GLV Admin Logic - Handles dashboard management for parcels and vault accounts
document.addEventListener('DOMContentLoaded', () => {
    // Initial stats and board rendering
    updateDashboardStats();
    renderLogisticsTable();
    renderParcelsTable();
    renderVaultsTable();
    renderAccessTable();
    renderMessagesTable();

    // Populate admin info
    if (window.goldData && window.goldData.adminUser) {
        document.getElementById('admin-name').textContent = window.goldData.adminUser.name;
        document.getElementById('admin-last-login').textContent = "Last login: " + window.goldData.adminUser.lastLogin;
    }

    // Live refresh when data changes (e.g. from another tab)
    window.addEventListener('goldDataUpdated', () => {
        updateDashboardStats();
        renderLogisticsTable();
        renderParcelsTable();
        renderVaultsTable();
        renderMessagesTable();
    });
});

// Section Switching Logic
function showSection(sectionId) {
    // Hide all
    document.querySelectorAll('.admin-panel').forEach(section => {
        section.style.display = 'none';
    });

    // Reset Sidebar Links
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.classList.remove('active');
    });

    // Show selected
    document.getElementById(sectionId + '-section').style.display = 'block';

    // Highlight active link
    const activeLink = Array.from(document.querySelectorAll('.sidebar-nav a')).find(link => link.textContent.toLowerCase().includes(sectionId));
    if (activeLink) activeLink.classList.add('active');

    // Update title
    const sectionTitle = sectionId === 'overview' ? 'Admin Overview' : 
                         sectionId === 'parcels' ? 'Parcel Management' : 
                         sectionId === 'vaults' ? 'Vault Management' : 'Communications';
    document.getElementById('section-title').textContent = sectionTitle;

    // Refresh data when switching
    updateDashboardStats();
    if (sectionId === 'overview') renderLogisticsTable();
    if (sectionId === 'parcels') renderParcelsTable();
    if (sectionId === 'vaults') renderVaultsTable();
    if (sectionId === 'access') renderAccessTable();
    if (sectionId === 'messages') renderMessagesTable();
}

// Global Notification Helper
function showNotification(message) {
    const toast = document.createElement('div');
    toast.className = 'glass-card';
    toast.style.cssText = `
        position: fixed; top: 2rem; right: 2rem; z-index: 10000;
        padding: 1rem 2rem; border-left: 4px solid var(--gold-primary);
        background: rgba(10, 10, 10, 0.95); animation: slideIn 0.3s ease-out;
    `;
    toast.innerHTML = `<span class="gold-text">STATUS:</span> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-in reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Stats Calculation
function updateDashboardStats() {
    const data = window.goldData;
    document.getElementById('stat-parcels').textContent = data.parcels.length;
    document.getElementById('stat-vaults').textContent = data.vaultAccounts.length;
    document.getElementById('stat-transit').textContent = data.parcels.filter(p => p.status === 'In Transit').length;
    
    // Estimate total managed value
    let totalValueStr = "$11.6M"; // Placeholder - Could calculate if needed
    document.getElementById('stat-value').textContent = totalValueStr;
}

// Table Rendering - Overview Logistics
function renderLogisticsTable() {
    const tableBody = document.getElementById('recent-logistics-body');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    window.goldData.parcels.slice(0, 5).forEach(parcel => {
        const lastUpdate = parcel.history[parcel.history.length - 1];
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="gold-text">${parcel.id}</td>
            <td><span class="badge ${getStatusBadgeClass(parcel.status)}">${parcel.status}</span></td>
            <td>${parcel.currentLocation}</td>
            <td>${lastUpdate ? lastUpdate.date : 'N/A'}</td>
        `;
        tableBody.appendChild(tr);
    });
}

// Table Rendering - Parcel Management
function renderParcelsTable() {
    const tableBody = document.getElementById('parcels-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    window.goldData.parcels.forEach(parcel => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="gold-text">${parcel.id}</td>
            <td>${parcel.sender}</td>
            <td>${parcel.receiver}</td>
            <td>${parcel.weight}</td>
            <td><span class="badge ${getStatusBadgeClass(parcel.status)}">${parcel.status}</span></td>
            <td>
                <button class="action-btn" onclick="openEditParcelModal('${parcel.id}')">Update</button>
                <button class="action-btn" onclick="toggleParcelPause('${parcel.id}')">${parcel.status === 'Paused' ? 'Resume' : 'Pause'}</button>
                <button class="action-btn btn-danger" onclick="deleteParcel('${parcel.id}')" style="background: rgba(255, 68, 68, 0.1); color: #ff4444; border-color: rgba(255,68,68,0.2);">Delete</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Table Rendering - Vault Management
function renderVaultsTable() {
    const tableBody = document.getElementById('vaults-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    window.goldData.vaultAccounts.forEach(vault => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="gold-text">${vault.accountId}</td>
            <td>${vault.clientName}</td>
            <td>${vault.weight}</td>
            <td>${vault.estimatedValue}</td>
            <td><span class="badge ${vault.status === 'Active' ? 'badge-active' : 'badge-frozen'}">${vault.status}</span></td>
            <td>
                <button class="action-btn" onclick="openEditVaultModal('${vault.accountId}')">Manage</button>
                <button class="action-btn" onclick="deleteVault('${vault.accountId}')" style="background: rgba(255, 68, 68, 0.1); color: #ff4444; border-color: rgba(255,68,68,0.2);">Delete</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Table Rendering - Client Access Portals
function renderAccessTable() {
    const tableBody = document.getElementById('access-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (!window.goldData || !window.goldData.userAccounts) return;

    window.goldData.userAccounts.forEach(acc => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="gold-text">${acc.clientName}</td>
            <td>${acc.username}</td>
            <td style="font-family: monospace;">${acc.password}</td>
            <td>${acc.vaultId}</td>
            <td><span class="badge ${acc.status === 'Active' ? 'badge-active' : 'badge-frozen'}">${acc.status}</span></td>
            <td>
                <button class="action-btn" onclick="toggleUserStatus(${acc.id})">${acc.status === 'Active' ? 'Revoke' : 'Set Active'}</button>
                <button class="action-btn" onclick="deleteUserLogin(${acc.id})" style="background: rgba(255, 68, 68, 0.1); color: #ff4444; border-color: rgba(255,68,68,0.2);">Delete</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Table Rendering - Messaging (Grouped by Conversation)
function renderMessagesTable() {
    const tableBody = document.getElementById('messages-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    // Group messages by sender
    const conversations = {};
    window.goldData.supportMessages.forEach(msg => {
        if (!conversations[msg.sender]) {
            conversations[msg.sender] = [];
        }
        conversations[msg.sender].push(msg);
    });

    Object.keys(conversations).forEach(sender => {
        const msgs = conversations[sender];
        const latestMsg = msgs[msgs.length - 1];
        const unreadCount = msgs.filter(m => m.status === 'Unread').length;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${latestMsg.date}</td>
            <td class="gold-text">${sender}</td>
            <td><strong>${latestMsg.subject}</strong><br><small class="text-gray">${msgs.length} messages in thread</small></td>
            <td>
                ${unreadCount > 0 ? `<span class="badge badge-transit">${unreadCount} New</span>` : `<span class="badge badge-active">Read</span>`}
            </td>
            <td>
                <button class="action-btn" onclick="openConversation('${sender}')">Open Chat</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

function markMessageRead(id) {
    const msg = window.goldData.supportMessages.find(m => m.id === id);
    if (msg) {
        msg.status = 'Read';
        window.saveGoldData();
        renderMessagesTable();
    }
}

// Modal Logic - New Records with Auto-Generation
function openNewParcelModal() {
    document.getElementById('add-parcel-form').reset();
    generateTrackingId();
    document.getElementById('add-parcel-modal').style.display = 'flex';
}

function generateTrackingId() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let id = "GL-";
    // 4 chars - 4 chars
    for(let i=0; i<4; i++) id += chars.charAt(Math.floor(Math.random() * chars.length));
    id += "-";
    for(let i=0; i<4; i++) id += chars.charAt(Math.floor(Math.random() * chars.length));
    document.getElementById('add-p-id').value = id;
}

function openNewVaultModal() {
    document.getElementById('add-vault-form').reset();
    generateVaultId();
    document.getElementById('add-vault-modal').style.display = 'flex';
}

function generateVaultId() {
    const num = Math.floor(10000 + Math.random() * 90000);
    document.getElementById('add-v-id').value = `VAULT-X${num}`;
}

// Modal Interaction Logic
function openEditParcelModal(parcelId) {
    const parcel = window.goldData.parcels.find(p => p.id === parcelId);
    if (!parcel) return;

    document.getElementById('edit-parcel-id').value = parcel.id;
    document.getElementById('edit-parcel-status').value = parcel.status;
    document.getElementById('edit-parcel-location').value = parcel.currentLocation;
    document.getElementById('edit-parcel-address').value = parcel.shippingAddress || '';
    document.getElementById('edit-parcel-msg').value = parcel.adminMessage;
    
    document.getElementById('parcel-modal').style.display = 'flex';
}

function openEditVaultModal(vaultId) {
    const vault = window.goldData.vaultAccounts.find(v => v.accountId === vaultId);
    if (!vault) return;

    document.getElementById('edit-vault-id').value = vault.accountId;
    document.getElementById('edit-vault-weight').value = vault.weight;
    document.getElementById('edit-vault-value').value = vault.estimatedValue;
    document.getElementById('edit-vault-status').value = vault.status;
    document.getElementById('edit-vault-notice').value = vault.adminNotices;
    
    document.getElementById('vault-modal').style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Creation Logic
function openAddParcelModal() {
    document.getElementById('add-parcel-form').reset();
    document.getElementById('add-parcel-modal').style.display = 'flex';
}

function openAddVaultModal() {
    document.getElementById('add-vault-form').reset();
    document.getElementById('add-vault-modal').style.display = 'flex';
}

function saveNewParcel() {
    const id = document.getElementById('add-p-id').value.trim().toUpperCase();
    const sender = document.getElementById('add-p-sender').value.trim();
    const receiver = document.getElementById('add-p-receiver').value.trim();
    const weight = document.getElementById('add-p-weight').value.trim();
    const dest = document.getElementById('add-p-dest').value.trim();
    const address = document.getElementById('add-p-address').value.trim();

    if (!id || !sender) {
        alert("Please provide at least a Tracking ID and Sender name.");
        return;
    }

    const newParcel = {
        id: id,
        sender: sender,
        receiver: receiver,
        weight: weight,
        destination: dest,
        shippingAddress: address,
        status: "Created",
        currentLocation: "Origin Facility",
        expectedDelivery: "TBD",
        type: "Precious Metals",
        adminMessage: "Shipment initialized and awaiting processing.",
        history: [
            {
                date: new Date().toISOString().slice(0, 16).replace('T', ' '),
                location: "Origin Facility",
                status: "Created",
                detail: "Secure shipment record established in GLV global database."
            }
        ]
    };

    window.goldData.parcels.push(newParcel);
    window.saveGoldData();
    renderParcelsTable();
    renderLogisticsTable();
    updateDashboardStats();
    closeModal('add-parcel-modal');
}

function saveNewVault() {
    const client = document.getElementById('add-v-client').value.trim();
    const id = document.getElementById('add-v-id').value.trim().toUpperCase();
    const weight = document.getElementById('add-v-weight').value.trim();
    const value = document.getElementById('add-v-value').value.trim();

    if (!client || !id) {
        alert("Please provide Client Name and Account ID.");
        return;
    }

    const newVault = {
        accountId: id,
        clientName: client,
        weight: weight + " kg",
        estimatedValue: value,
        status: "Active",
        adminNotices: "Welcome to GLV Secure Vaulting Services. Your account is now active."
    };

    window.goldData.vaultAccounts.push(newVault);
    window.saveGoldData();
    renderVaultsTable();
    updateDashboardStats();
    closeModal('add-vault-modal');
}

// Login Management Logic
function openGenerateLoginModal() {
    document.getElementById('add-login-form').reset();
    generateRandomPass();
    document.getElementById('add-login-modal').style.display = 'flex';
}

function generateRandomPass() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let pass = "GLV-";
    for(let i=0; i<8; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
    document.getElementById('add-l-pass').value = pass;
}

function saveNewLogin() {
    const name = document.getElementById('add-l-name').value.trim();
    const user = document.getElementById('add-l-user').value.trim();
    const vaultId = document.getElementById('add-l-vault').value.trim().toUpperCase();
    const pass = document.getElementById('add-l-pass').value;

    if (!name || !user) {
        alert("Client name and username required.");
        return;
    }

    // Check if vault already exists, if not, create a placeholder
    const existingVault = window.goldData.vaultAccounts.find(v => v.accountId === vaultId);
    if (!existingVault && vaultId) {
        const placeholderVault = {
            accountId: vaultId,
            clientName: name,
            weight: "0.0 kg",
            estimatedValue: "$0.00",
            status: "Pending Deposit",
            adminNotices: "Account initialized. Your secure storage region is being assigned."
        };
        window.goldData.vaultAccounts.push(placeholderVault);
        renderVaultsTable();
    }

    const newAcc = {
        id: Date.now(),
        username: user,
        password: pass,
        clientName: name,
        vaultId: vaultId || "PENDING",
        status: "Active"
    };

    window.goldData.userAccounts.push(newAcc);
    window.saveGoldData();
    renderAccessTable();
    closeModal('add-login-modal');
}

function toggleUserStatus(id) {
    const acc = window.goldData.userAccounts.find(a => a.id === id);
    if (acc) {
        acc.status = acc.status === 'Active' ? 'Revoked' : 'Active';
        window.saveGoldData();
        renderAccessTable();
    }
}

function openConversation(sender) {
    const historyEl = document.getElementById('admin-chat-history');
    if (!historyEl) return;
    
    document.getElementById('reply-sender-name').value = sender;
    document.getElementById('chat-client-name').textContent = `Inquiry: ${sender}`;
    historyEl.innerHTML = '';

    // Filter messages for this client
    const msgs = window.goldData.supportMessages.filter(m => m.sender === sender);
    
    msgs.forEach(m => {
        // Mark as read immediately when viewed
        m.status = 'Read';
        
        const clientMsg = document.createElement('div');
        clientMsg.style.marginBottom = '1rem';
        clientMsg.innerHTML = `
            <div style="font-size: 0.75rem; color: var(--gold-primary); margin-bottom: 0.2rem;">${sender} | ${m.date}</div>
            <div style="background: rgba(255,255,255,0.05); padding: 0.82rem; border-radius: 6px; font-size: 0.9rem; border-left: 3px solid #666;">
                <strong>${m.subject}:</strong> ${m.body}
            </div>
        `;
        historyEl.appendChild(clientMsg);

        if (m.reply) {
            const adminReply = document.createElement('div');
            adminReply.style.marginLeft = '2rem';
            adminReply.style.marginBottom = '1.5rem';
            adminReply.innerHTML = `
                <div style="font-size: 0.75rem; color: #fff; margin-bottom: 0.2rem; text-align: right;">GLV Official Reply</div>
                <div style="background: rgba(212, 175, 55, 0.1); border: 1px solid var(--gold-soft); padding: 0.8rem; border-radius: 6px; font-size: 0.9rem;">
                    ${m.reply}
                </div>
            `;
            historyEl.appendChild(adminReply);
        }
    });

    window.saveGoldData();
    renderMessagesTable(); // Update counts in main menu
    document.getElementById('reply-modal').style.display = 'flex';
    historyEl.scrollTop = historyEl.scrollHeight;
}

function saveAdminChatReply() {
    const sender = document.getElementById('reply-sender-name').value;
    const body = document.getElementById('admin-reply-body').value;
    if (!body) return;

    // Attach reply to the LATEST message without a reply, or the latest unreplied message
    const msgs = window.goldData.supportMessages.filter(m => m.sender === sender);
    const lastUnreplied = msgs.reverse().find(m => !m.reply);
    
    if (lastUnreplied) {
        lastUnreplied.reply = body;
    } else if (msgs.length > 0) {
        // Just append to the latest message anyway for prototype purposes
        window.goldData.supportMessages[window.goldData.supportMessages.length - 1].reply = body;
    }

    window.saveGoldData();
    document.getElementById('admin-reply-body').value = '';
    openConversation(sender); // Refresh view
    window.dispatchEvent(new CustomEvent('goldDataUpdated'));
}

// Data Mutation Logic
function saveParcelUpdate() {
    const id = document.getElementById('edit-parcel-id').value;
    const status = document.getElementById('edit-parcel-status').value;
    const location = document.getElementById('edit-parcel-location').value;
    const address = document.getElementById('edit-parcel-address').value;
    const msg = document.getElementById('edit-parcel-msg').value;

    const parcelIndex = window.goldData.parcels.findIndex(p => p.id === id);
    if (parcelIndex > -1) {
        const parcel = window.goldData.parcels[parcelIndex];
        
        // Add to history IF status changed or location changed
        if (parcel.status !== status || parcel.currentLocation !== location) {
            parcel.history.push({
                date: new Date().toISOString().slice(0, 16).replace('T', ' '),
                location: location || parcel.currentLocation,
                status: status,
                detail: `Manual update by secure logistics administrator.`
            });
        }

        parcel.status = status;
        parcel.currentLocation = location;
        parcel.shippingAddress = address;
        parcel.adminMessage = msg;

        window.saveGoldData();

        // Re-render
        renderParcelsTable();
        renderLogisticsTable();
        updateDashboardStats();
        closeModal('parcel-modal');
    }
}

function toggleParcelPause(id) {
    const parcel = window.goldData.parcels.find(p => p.id === id);
    if (parcel) {
        parcel.status = parcel.status === 'Paused' ? 'In Transit' : 'Paused';
        window.saveGoldData();
        renderParcelsTable();
    }
}

function saveVaultUpdate() {
    const id = document.getElementById('edit-vault-id').value;
    const weight = document.getElementById('edit-vault-weight').value;
    const value = document.getElementById('edit-vault-value').value;
    const status = document.getElementById('edit-vault-status').value;
    const notice = document.getElementById('edit-vault-notice').value;

    const vault = window.goldData.vaultAccounts.find(v => v.accountId === id);
    if (vault) {
        vault.weight = weight;
        vault.estimatedValue = value;
        vault.status = status;
        vault.adminNotices = notice;

        window.saveGoldData();

        renderVaultsTable();
        closeModal('vault-modal');
    }
}

function toggleVaultStatus(id) {
    const vault = window.goldData.vaultAccounts.find(v => v.accountId === id);
    if (vault) {
        vault.status = vault.status === 'Active' ? 'Frozen' : 'Active';
        window.saveGoldData();
        renderVaultsTable();
    }
}

// Custom Confirmation System (Replaces browser confirm)
function showConfirm(message) {
    return new Promise((resolve) => {
        document.getElementById('confirm-msg').textContent = message;
        document.getElementById('confirm-modal').style.display = 'flex';
        
        const yesBtn = document.getElementById('confirm-yes-btn');
        const handleYes = () => {
            closeModal('confirm-modal');
            yesBtn.removeEventListener('click', handleYes);
            resolve(true);
        };
        
        // Clean up any old listeners
        const newYesBtn = yesBtn.cloneNode(true);
        yesBtn.parentNode.replaceChild(newYesBtn, yesBtn);
        newYesBtn.addEventListener('click', handleYes);
    });
}

async function deleteParcel(id) {
    const ok = await showConfirm(`CRITICAL PROTOCOL: Manually delete Shipment ID: ${id}? THIS ACTION IS PERMANENT.`);
    if (ok) {
        window.goldData.parcels = window.goldData.parcels.filter(p => p.id !== id);
        window.saveGoldData();
        renderParcelsTable();
        renderLogisticsTable();
        updateDashboardStats();
        showNotification(`Shipment ${id} purged from global database.`);
    }
}

async function deleteVault(id) {
    const ok = await showConfirm(`CRITICAL PROTOCOL: Securely purge Vault ID: ${id} records? Data will be lost.`);
    if (ok) {
        window.goldData.vaultAccounts = window.goldData.vaultAccounts.filter(v => v.accountId !== id);
        window.saveGoldData();
        renderVaultsTable();
        updateDashboardStats();
        showNotification(`Vault ${id} records purged successfully.`);
    }
}

async function deleteUserLogin(id) {
    const ok = await showConfirm(`SECURITY ALERT: Permanently revoke and delete Client ID: ${id}?`);
    if (ok) {
        window.goldData.userAccounts = window.goldData.userAccounts.filter(a => a.id !== id);
        window.saveGoldData();
        renderAccessTable();
        showNotification(`Client access ID ${id} revoked and deleted.`);
    }
}

// Helper: Status badge color mapping
function getStatusBadgeClass(status) {
    switch (status) {
        case 'In Transit': return 'badge-transit';
        case 'Held': return 'badge-frozen'; 
        case 'Delivered': return 'badge-active';
        case 'Paused': return 'badge-frozen';
        default: return '';
    }
}
