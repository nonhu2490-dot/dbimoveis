import { GoogleGenAI, Type } from '@google/genai';
import { verifyAdminRequest } from './_auth.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  const authResult = await verifyAdminRequest(req.headers);
  if (!authResult.authorized) {
    res.status(401).json({ error: authResult.reason || 'Não autorizado.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      configured: false,
      error: 'Análise por IA inativa: configure a variável GEMINI_API_KEY no servidor para habilitar sugestões automáticas.',
    });
    return;
  }

  const { imageUrls = [], context = {}, tone = 'luxuoso' } = req.body || {};
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
    res.status(400).json({ error: 'Envie ao menos uma URL de foto cadastrada para análise.' });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const parts: any[] = [];

    const maxImages = imageUrls.slice(0, 4);
    for (const url of maxImages) {
      if (typeof url === 'string' && url.startsWith('https://')) {
        const imgResp = await fetch(url);
        if (imgResp.ok) {
          const mimeType = imgResp.headers.get('content-type') || 'image/jpeg';
          const arrBuf = await imgResp.arrayBuffer();
          const b64 = Buffer.from(arrBuf).toString('base64');
          parts.push({ inlineData: { data: b64, mimeType } });
        }
      }
    }

    if (parts.length === 0) {
      res.status(400).json({ error: 'Não foi possível ler as imagens para análise.' });
      return;
    }

    const promptText = `Você é um redator sênior de mercado imobiliário na Costa Esmeralda (Itapema, Porto Belo e Bombinhas — SC) para a corretora Luciana Moreno (CRECI-SC 64580F), Estrategista de Ciclo Imobiliário e consultora para investidores.
Analise exclusivamente o que é VISÍVEL nas imagens e nos dados confirmados fornecidos pela corretora abaixo.
REGRA INEGOCIÁVEL: NUNCA invente metragem, quantidade de quartos, endereço, preço ou equipamento que não esteja visível nas fotos ou declarado nos dados abaixo.
Tom solicitado: ${tone}.
Dados informados pela corretora: ${JSON.stringify(context)}.

Retorne um JSON estruturado em português do Brasil com:
- roomClassifications: lista de strings classificando o ambiente visível de cada foto na ordem
- visibleFinishes: lista de acabamentos ou características realmente visíveis (máx 8)
- suggestedTitle: título comercial elegante sem inventar medidas
- suggestedDescription: descrição editorial em parágrafos (máx 3 parágrafos) para revisão da corretora
- seoDescription: meta description objetiva até 155 caracteres
- whatsappCopy: texto curto de apresentação para WhatsApp`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roomClassifications: { type: Type.ARRAY, items: { type: Type.STRING } },
            visibleFinishes: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedTitle: { type: Type.STRING },
            suggestedDescription: { type: Type.STRING },
            seoDescription: { type: Type.STRING },
            whatsappCopy: { type: Type.STRING },
          },
          required: ['roomClassifications', 'visibleFinishes', 'suggestedTitle', 'suggestedDescription', 'seoDescription', 'whatsappCopy'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.status(200).json({ configured: true, suggestion: parsed });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || 'Erro ao processar análise por IA.' });
  }
}
