const OpenAI = require('openai');
const { tools, toolDefinitions } = require('./tools');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function runAgent(userMessage, conversationHistory = []) {
  // Konuşma geçmişine kullanıcı mesajını ekle
  const messages = [
    {
      role: "system",
      content: "Sen yardımcı bir asistansın. Hava durumu, hesaplama ve görev yönetimi konularında yardımcı olabilirsin."
    },
    ...conversationHistory,
    { role: "user", content: userMessage }
  ];

  // İlk LLM çağrısı
  let response = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: messages,
    tools: toolDefinitions,
    tool_choice: "auto"
  });

  let assistantMessage = response.choices[0].message;
  
  // Tool çağrısı var mı kontrol et
  while (assistantMessage.tool_calls) {
    console.log("🔧 Tool çağrısı yapılıyor:", assistantMessage.tool_calls);
    
    // Mesajları güncelle
    messages.push(assistantMessage);
    
    // Her tool çağrısını işle
    for (const toolCall of assistantMessage.tool_calls) {
      const functionName = toolCall.function.name;
      const functionArgs = JSON.parse(toolCall.function.arguments);
      
      console.log(`📞 ${functionName} çağrılıyor:`, functionArgs);
      
      // Tool'u çalıştır
      const functionResponse = await tools[functionName](functionArgs);
      
      console.log(`✅ ${functionName} sonucu:`, functionResponse);
      
      // Tool sonucunu mesajlara ekle
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: functionResponse
      });
    }
    
    // LLM'e tool sonuçlarını gönder, yeni yanıt al
    response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messages
    });
    
    assistantMessage = response.choices[0].message;
  }
  
  return {
    response: assistantMessage.content,
    updatedHistory: [...conversationHistory, 
      { role: "user", content: userMessage },
      { role: "assistant", content: assistantMessage.content }
    ]
  };
}

module.exports = { runAgent };