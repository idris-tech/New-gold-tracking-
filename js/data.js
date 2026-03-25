
// Sample Data for Gold Logistics and Vault Management Prototype
// This file simulates a database for front-end demonstration with Session Persistence

const DEFAULT_DATA = {
    parcels: [
        {
            id: "GL-7829-XQY",
            sender: "Zurich Bullion Exchange",
            receiver: "John J. Sterling",
            weight: "25.5 kg",
            destination: "London, UK",
            shippingAddress: "124 Park Lane, Mayfair, London W1K 7AF, United Kingdom",
            status: "In Transit",
            currentLocation: "Paris Logistics Hub",
            expectedDelivery: "2026-03-28",
            type: "Fine Gold .999",
            adminMessage: "Shipment cleared French customs. Proceeding to Eurotunnel.",
            history: [
                { date: "2026-03-24 09:00", location: "Zurich, CH", status: "Created", detail: "Shipment initialized at Zurich Secure Vault." },
                { date: "2026-03-24 14:00", location: "Zurich Airport", status: "Processing", detail: "Security screening and manifesting complete." },
                { date: "2026-03-25 08:30", location: "Paris Logistics Hub", status: "In Transit", detail: "Arrived at Paris regional distribution center." }
            ]
        },
        {
            id: "GL-4105-VPT",
            sender: "Perth Mint Australia",
            receiver: "Sarah Kensington",
            type: "Gold Coins (Mixed)",
            weight: "5.2 kg",
            destination: "Dubai, UAE",
            dispatchDate: "2026-03-15",
            expectedDelivery: "2026-03-22",
            currentLocation: "Dubai International Airport",
            status: "Held",
            adminMessage: "Awaiting final customs clearance and security verification.",
            history: [
                { date: "2026-03-15 08:30", location: "Perth, Australia", status: "Created", detail: "Secure pickup confirmed." },
                { date: "2026-03-18 19:40", location: "Singapore", status: "In Transit", detail: "Refueling and security check." },
                { date: "2026-03-21 11:00", location: "Dubai, UAE", status: "Held", detail: "Held for regulatory verification." }
            ]
        },
        {
            id: "GL-9932-MWQ",
            sender: "Direct Bullion London",
            receiver: "Michael Aris",
            type: "Raw Gold Dust",
            weight: "2.8 kg",
            destination: "Geneva, Switzerland",
            dispatchDate: "2026-03-24",
            expectedDelivery: "2026-03-26",
            currentLocation: "London Central Depot",
            status: "Processing",
            adminMessage: "Preparing for high-security air transport.",
            history: [
                { date: "2026-03-24 16:00", location: "London, UK", status: "Created", detail: "Registered for express delivery." },
                { date: "2026-03-24 20:30", location: "London, UK", status: "Processing", detail: "Security sealing complete." }
            ]
        }
    ],
    vaultAccounts: [
        {
            accountId: "VAULT-X7718",
            clientName: "John J. Sterling",
            goldType: "Fine Gold Ingots",
            weight: "45.0 kg",
            purity: "999.9 Fine",
            estimatedValue: "$3,150,000",
            status: "Active",
            adminNotices: "Quarterly security audit completed on March 1st.",
            deposits: [
                { date: "2025-11-15", amount: "20 kg", type: "Ingots" },
                { date: "2026-02-10", amount: "25 kg", type: "Ingots" }
            ],
            withdrawals: []
        },
        {
            accountId: "VAULT-M2294",
            clientName: "Imperial Holdings Ltd",
            goldType: "Bullion Coins",
            weight: "125.4 kg",
            purity: "Various (Avg. 917)",
            estimatedValue: "$8,520,000",
            status: "Frozen",
            adminNotices: "Account temporarily frozen due to pending regulatory compliance update.",
            deposits: [
                { date: "2024-05-20", amount: "100 kg", type: "Bulk" },
                { date: "2025-01-12", amount: "25.4 kg", type: "Coins" }
            ],
            withdrawals: [
                { date: "2026-03-05", amount: "10 kg", type: "Withdrawal" }
            ]
        }
    ],
    adminUser: {
        name: "Director Marcus",
        role: "Head of Operations",
        lastLogin: "2026-03-25 08:30"
    },
    supportMessages: [
        { id: 1, sender: "John J. Sterling", subject: "Vault Insurance Inquiry", body: "I would like to increase my coverage for the new deposit.", status: "Read", date: "2026-03-24 14:00", reply: "Our insurance team is reviewing your request. Expect a quote within 24 hours." }
    ],
    userAccounts: [
        { id: 101, username: "sterling_vault", password: "GLV-SECURE-2026", clientName: "John J. Sterling", vaultId: "VAULT-X7718", joinYear: 2022, status: "Active" },
        { id: 102, username: "admin", password: "admin", clientName: "Director Marcus", vaultId: "N/A", joinYear: 2019, status: "Active" }
    ]
};

// Persistence Layer - Check localStorage first
const storageKey = 'glv_prototype_data';
let goldData = JSON.parse(localStorage.getItem(storageKey));

if (!goldData) {
    goldData = DEFAULT_DATA;
    localStorage.setItem(storageKey, JSON.stringify(goldData));
}

// Function to save current state
window.saveGoldData = () => {
    localStorage.setItem(storageKey, JSON.stringify(window.goldData));
};

// If loading from old localStorage, ensure new properties exist
if (goldData) {
    if (!goldData.userAccounts) {
        goldData.userAccounts = [
            { id: 101, username: "sterling_vault", password: "GLV-SECURE-2026", clientName: "John J. Sterling", vaultId: "VAULT-X7718", status: "Active" },
            { id: 102, username: "admin", password: "admin", clientName: "Director Marcus", vaultId: "N/A", status: "Active" }
        ];
    } else {
        // Ensure admin specifically exists
        const adminExists = goldData.userAccounts.some(u => u.username === 'admin');
        if (!adminExists) {
            goldData.userAccounts.push({ id: 102, username: "admin", password: "admin", clientName: "Director Marcus", vaultId: "N/A", status: "Active" });
        }
    }
    localStorage.setItem(storageKey, JSON.stringify(goldData));
}

// Export to window object for browser access
window.goldData = goldData;

// Cross-tab synchronization
window.addEventListener('storage', (e) => {
    if (e.key === storageKey) {
        window.goldData = JSON.parse(e.newValue);
        // Dispatch custom event so pages can re-render if they want
        window.dispatchEvent(new CustomEvent('goldDataUpdated'));
    }
});
