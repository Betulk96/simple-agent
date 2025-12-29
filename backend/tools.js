// Basit tool'lar - gerçek API'ler yerine mock data
const tools = {
  get_weather: async ({ location }) => {
    // Gerçekte weather API çağrısı yapılır
    const mockWeather = {
      "Istanbul": "15°C, Bulutlu",
      "Ankara": "10°C, Güneşli",
      "İzmir": "18°C, Parçalı bulutlu"
    };
    return mockWeather[location] || "Hava durumu bilgisi bulunamadı";
  },

  calculate: async ({ expression }) => {
    try {
      // Güvenlik için eval yerine bir math parser kullan (production'da)
      return eval(expression).toString();
    } catch (error) {
      return "Hesaplama hatası";
    }
  },

  add_todo: async ({ task }) => {
    // Gerçekte database'e kaydedilir
    return `Görev eklendi: ${task}`;
  }
};

// Tool tanımları - LLM'e bunları göndereceğiz
const toolDefinitions = [
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "Belirtilen şehrin hava durumunu getirir",
      parameters: {
        type: "object",
        properties: {
          location: {
            type: "string",
            description: "Şehir adı (örn: Istanbul, Ankara)"
          }
        },
        required: ["location"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "calculate",
      description: "Matematiksel hesaplamalar yapar",
      parameters: {
        type: "object",
        properties: {
          expression: {
            type: "string",
            description: "Hesaplanacak matematiksel ifade (örn: 25 * 4 + 10)"
          }
        },
        required: ["expression"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "add_todo",
      description: "Yapılacaklar listesine görev ekler",
      parameters: {
        type: "object",
        properties: {
          task: {
            type: "string",
            description: "Eklenecek görev"
          }
        },
        required: ["task"]
      }
    }
  }
];

module.exports = { tools, toolDefinitions };