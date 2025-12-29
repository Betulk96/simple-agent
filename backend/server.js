require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { runAgent } = require('./agent');

const app = express();
app.use(cors());
app.use(express.json());

// Konuşma geçmişini saklamak için (production'da database kullan)
const conversations = {};

app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    // Session için konuşma geçmişini al
    if (!conversations[sessionId]) {
      conversations[sessionId] = [];
    }
    
    // Agent'ı çalıştır
    const result = await runAgent(message, conversations[sessionId]);
    
    // Konuşma geçmişini güncelle
    conversations[sessionId] = result.updatedHistory;
    
    res.json({ 
      response: result.response,
      success: true 
    });
    
  } catch (error) {
    console.error('Hata:', error);
    res.status(500).json({ 
      error: 'Bir hata oluştu', 
      details: error.message 
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server ${PORT} portunda çalışıyor`);
});
