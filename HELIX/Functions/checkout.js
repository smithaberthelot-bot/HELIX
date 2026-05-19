// netlify/functions/checkout.js
// Crée une session Stripe à 490€ et stocke les marqueurs ADN dans les métadonnées

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method not allowed' };

  try {
    const { lang = 'fr', markers = {} } = JSON.parse(event.body || '{}');
    const base = process.env.URL || 'https://helix.reconnectstory.com';

    // Compresser les marqueurs en JSON court pour les métadonnées Stripe
    const markersStr = JSON.stringify(markers).slice(0, 490); // limite Stripe 500 chars

    const names = {
      fr: 'HELIX — Rapport ADN pour adoptés (490€)',
      en: 'HELIX — DNA Report for Adoptees (€490)',
      es: 'HELIX — Informe ADN para adoptados (490€)',
    };

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'eur',
          unit_amount: 49000, // 490€
          product_data: {
            name: names[lang] || names.fr,
            description: lang === 'fr'
              ? '10 sections · 80 marqueurs · PDF 30 pages · 1 test financé via Reconnect Origins'
              : '10 sections · 80 markers · 30-page PDF · 1 test funded via Reconnect Origins',
          },
        },
        quantity: 1,
      }],
      mode: 'payment',
      customer_creation: 'always',
      invoice_creation: { enabled: true },
      locale: lang === 'es' ? 'es' : lang === 'en' ? 'en' : 'fr',
      metadata: { lang, markers: markersStr },
      custom_text: {
        submit: {
          message: lang === 'fr'
            ? '⚕️ Outil éducatif uniquement, non médical. 🔒 Tes données brutes ne nous parviennent jamais. 1 achat = 1 test financé via Reconnect Origins.'
            : '⚕️ Educational tool only, not medical. 🔒 Your raw data never reaches us. 1 purchase = 1 test funded via Reconnect Origins.',
        }
      },
      success_url: `${base}/success.html?session_id={CHECKOUT_SESSION_ID}&lang=${lang}`,
      cancel_url: `${base}/app.html`,
    });

    return { statusCode: 200, headers, body: JSON.stringify({ url: session.url }) };
  } catch (err) {
    console.error('Stripe error:', err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
