
// Floating Chat Widget Interaction for GLV Logistics
document.addEventListener('DOMContentLoaded', () => {
    // Inject chat HTML to body
    const chatWidget = document.createElement('div');
    chatWidget.id = 'glv-chat-widget';
    chatWidget.style.display = 'none'; // Hidden by default
    chatWidget.innerHTML = `
        <div class="chat-button outfit" onclick="toggleChatWindow()">🗨️</div>
        <div class="chat-window" id="chat-window">
            <div class="chat-header">
                <h4 class="outfit">GLV Live Support</h4>
                <div class="chat-close" onclick="toggleChatWindow()">×</div>
            </div>
            <div class="chat-messages" id="chat-messages">
                <div class="message message-bot">
                    Welcome to GLV Secure Logistics. Protocol verified. How can we assist you?
                </div>
            </div>
            <div class="chat-input-area">
                <input type="text" id="chat-input" placeholder="Type your message...">
                <button onclick="handleChatMessage()">Send</button>
            </div>
        </div>
    `;
    document.body.appendChild(chatWidget);

    // If on Dashboard, show immediately
    if (window.location.pathname.includes('user-dashboard')) {
        chatWidget.style.display = 'block';
    }

    // Initial render history
    renderChatHistory();

    // Support Enter key
    const chatInput = document.getElementById('chat-input');
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChatMessage();
    });

    // Listen for live updates (e.g. Admin reply from another tab)
    window.addEventListener('goldDataUpdated', () => {
        renderChatHistory();
    });
});

let isChatOpen = false;

function toggleChatWindow() {
    const windowEl = document.getElementById('chat-window');
    isChatOpen = !isChatOpen;
    windowEl.style.display = isChatOpen ? 'flex' : 'none';
    if (isChatOpen) renderChatHistory(); 
}

function renderChatHistory() {
    const messagesEl = document.getElementById('chat-messages');
    if (!messagesEl) return;
    
    // Clear and start with welcome
    messagesEl.innerHTML = `
        <div class="message message-bot">
            Welcome to GLV Secure Logistics. Protocol verified. How can we assist you?
        </div>
    `;

    // Only get messages from "Live Chat" for this user
    if (window.goldData && window.goldData.supportMessages) {
        window.goldData.supportMessages
            .filter(m => m.sender.includes("Live Chat"))
            .forEach(m => {
                addMessageToChat(m.body, 'user');
                if (m.reply) {
                    addMessageToChat(m.reply, 'bot');
                }
            });
    }
}

function handleChatMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if (!msg) return;

    // SAVE TO DATA STORE
    if (window.goldData && window.goldData.supportMessages) {
        const newMessage = {
            id: Date.now(),
            sender: "John J. Sterling (Live Chat)",
            subject: "Live Chat Inquiry",
            body: msg,
            status: "Unread",
            date: new Date().toISOString().slice(0, 16).replace('T', ' ')
        };
        window.goldData.supportMessages.push(newMessage);
        window.saveGoldData();
        
        // Refresh local UI
        renderChatHistory();
        
        // Notify other windows/tabs
        window.dispatchEvent(new CustomEvent('goldDataUpdated'));
    }

    input.value = '';

    // Bot Response
    setTimeout(() => {
        addMessageToChat("Your message has been encrypted and sent to our secure hub. An agent will respond here soon.", 'bot');
    }, 800);
}

function showChatWidget() {
    const chatWidget = document.getElementById('glv-chat-widget');
    if (chatWidget) chatWidget.style.display = 'block';
}

function addMessageToChat(text, type) {
    const messages = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `message message-${type}`;
    div.textContent = text;
    messages.appendChild(div);
    
    // Auto scroll
    messages.scrollTop = messages.scrollHeight;
}
