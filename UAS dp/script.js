const products = [
    {
        name: "Nike Air Max",
        price: 1250000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        name: "Adidas Sneakers",
        price: 950000,
        image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500"
    },
    {
        name: "Classic Sneakers",
        price: 750000,
        image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500"
    }
];

let cart = [];

function tampilkanProduk(data) {
    const container = document.getElementById("products");
    container.innerHTML = "";

    data.forEach(p => {
        container.innerHTML += `
            <div class="card">
                <img src="${p.image}" alt="${p.name}">
                <h3>${p.name}</h3>
                <p>Rp${p.price.toLocaleString("id-ID")}</p>
                <button onclick="tambahKeranjang('${p.name}')">
                    Add to Cart
                </button>
            </div>
        `;
    });
}

function tambahKeranjang(nama) {
    const produk = products.find(p => p.name === nama);
    cart.push(produk);
    tampilkanKeranjang();
}

function tampilkanKeranjang() {
    const container = document.getElementById("cart");
    container.innerHTML = "";

    let total = 0;

    cart.forEach((p, index) => {
        total += p.price;

        container.innerHTML += `
            <div class="cart-item">
                <p>${p.name}</p>
                <p>Rp${p.price.toLocaleString("id-ID")}</p>

                <button onclick="hapusKeranjang(${index})">
                    Cancel
                </button>
            </div>
        `;
    });

    document.getElementById("jumlah").innerText = cart.length;

    document.getElementById("total").innerText =
        "Rp" + total.toLocaleString("id-ID");
}

function hapusKeranjang(index) {
    cart.splice(index, 1);
    tampilkanKeranjang();
}

document.getElementById("search").addEventListener("input", function() {
    const hasil = products.filter(p =>
        p.name.toLowerCase().includes(this.value.toLowerCase())
    );

    tampilkanProduk(hasil);
});

tampilkanProduk(products);


// =====================
// LANGFLOW CHATBOT
// =====================

const LANGFLOW_API_KEY = 'sk-fULansCDX7oeuVOcGrsofcMuy7i2T_27_LR8rqXlIOc';
const LANGFLOW_ENDPOINT = 'http://localhost:7860/api/v1/run/e1b1efa5-3027-410d-ab96-db227c977e06';
const chatSessionId = crypto.randomUUID();

function toggleChat() {
    const panel = document.getElementById('chat-panel');
    const icon = document.getElementById('chat-icon');
    const isOpen = panel.classList.toggle('open');
    icon.textContent = isOpen ? '✕' : '💬';
    if (isOpen) {
        document.getElementById('chat-input').focus();
    }
}

function handleChatKey(event) {
    if (event.key === 'Enter') sendMessage();
}

function appendMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    const bubble = document.createElement('div');
    bubble.classList.add('chat-bubble', sender);
    bubble.textContent = text;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
}

function setTyping(show) {
    const existing = document.getElementById('typing-indicator');
    if (show && !existing) {
        const container = document.getElementById('chat-messages');
        const typing = document.createElement('div');
        typing.id = 'typing-indicator';
        typing.classList.add('chat-bubble', 'bot', 'typing');
        typing.innerHTML = '<span></span><span></span><span></span>';
        container.appendChild(typing);
        container.scrollTop = container.scrollHeight;
    } else if (!show && existing) {
        existing.remove();
    }
}

function setSendDisabled(disabled) {
    document.getElementById('chat-send').disabled = disabled;
    document.getElementById('chat-input').disabled = disabled;
}

async function sendMessage() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    appendMessage(text, 'user');
    setSendDisabled(true);
    setTyping(true);

    const payload = {
        output_type: 'chat',
        input_type: 'chat',
        input_value: text,
        session_id: chatSessionId
    };

    try {
        const response = await fetch(LANGFLOW_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': LANGFLOW_API_KEY
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        // Ambil teks balasan dari struktur respons Langflow
        const reply =
            data?.outputs?.[0]?.outputs?.[0]?.results?.message?.text ||
            data?.outputs?.[0]?.outputs?.[0]?.messages?.[0]?.message ||
            data?.result ||
            'Maaf, saya tidak mendapat respons.';

        setTyping(false);
        appendMessage(reply, 'bot');

    } catch (err) {
        setTyping(false);
        const msg = err.message.includes('Failed to fetch')
            ? 'Tidak dapat terhubung ke server. Pastikan Langflow berjalan di localhost:7860.'
            : `Error: ${err.message}`;
        appendMessage(msg, 'bot error');
        console.error('Langflow error:', err);
    } finally {
        setSendDisabled(false);
        document.getElementById('chat-input').focus();
    }
}
