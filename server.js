const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { PDFParse } = require('pdf-parse');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '30mb' }));
app.use(express.static('public'));

app.post('/generate', async (req, res) => {
  try {
    const { prompt, pdfBase64, fileName } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'OPENAI_API_KEY manquante dans le fichier .env'
      });
    }

    let finalPrompt = prompt || '';

    if (pdfBase64) {
      try {
        const pdfBuffer = Buffer.from(pdfBase64, 'base64');

        const parser = new PDFParse({ data: pdfBuffer });
        const parsed = await parser.getText();
        await parser.destroy();

        const pdfText = (parsed.text || '').trim();

        if (!pdfText) {
          return res.status(400).json({
            error: 'Impossible d’extraire du texte depuis ce PDF. Il est peut-être scanné en image.'
          });
        }

        finalPrompt = `Nom du fichier : ${fileName || 'document.pdf'}

Voici le contenu extrait du PDF :

${pdfText}

${prompt || ''}`;
      } catch (pdfError) {
        console.error('Erreur extraction PDF :', pdfError);
        return res.status(500).json({
          error: 'Erreur lors de la lecture du PDF',
          details: pdfError.message
        });
      }
    }

    if (!finalPrompt.trim()) {
      return res.status(400).json({
        error: 'Aucun contenu à envoyer au modèle'
      });
    }

    const openaiResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        input: finalPrompt
      })
    });

    const rawText = await openaiResponse.text();

    if (!rawText) {
      return res.status(500).json({
        error: 'Réponse vide reçue depuis OpenAI'
      });
    }

    let data;
    try {
      data = JSON.parse(rawText);
    } catch (parseError) {
      console.error('Réponse non JSON OpenAI :', rawText);
      return res.status(500).json({
        error: 'Réponse OpenAI invalide',
        details: rawText
      });
    }

    if (!openaiResponse.ok) {
      return res.status(openaiResponse.status).json({
        error: data?.error?.message || 'Erreur API OpenAI',
        details: data
      });
    }

    return res.json(data);

  } catch (error) {
    console.error('Erreur serveur :', error);
    return res.status(500).json({
      error: 'Erreur serveur interne',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});