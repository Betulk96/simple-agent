const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const exampleButtons = document.querySelectorAll('.example-btn');

// Benzersiz session ID oluştur
const sessionId = 'session_' + Date.now();

// Örnek butonlara tıklama
exampleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        messageInput.value = btn.textContent;
        sendMessage();
    });
});

// Enter tuşu ile gönder
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Gönder butonu
sendButton.addEventListener('click', sendMessage);

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    // Kullanıcı mesajını göster
    addMessage(message, 'user');
    messageInput.value = '';
    
    // Loading göster
    const loadingId = addMessage('Düşünüyorum...', 'loading');
    
    // Buton ve inputu devre dışı bırak
    sendButton.disabled = true;
    messageInput.disabled = true;
    
    try {
        // Backend'e istek at
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                sessionId: sessionId
            })
        });
        
        const data = await response.json();
        
        // Loading mesajını kaldır
        document.getElementById(loadingId).remove();
        
        if (data.success) {
            addMessage(data.response, 'assistant');
        } else {
            addMessage('Bir hata oluştu: ' + data.error, 'assistant');
        }
        
    } catch (error) {
        console.error('Hata:', error);
        document.getElementById(loadingId).remove();
        addMessage('Bağlantı hatası. Lütfen tekrar deneyin.', 'assistant');
    } finally {
        // Buton ve inputu tekrar aktif et
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.focus();
    }
}

function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = text;
    
    const messageId = 'msg_' + Date.now();
    messageDiv.id = messageId;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return messageId;
}