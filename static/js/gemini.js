// ── gemini.js — Gemini API call + JSON response parser ──

const GEMINI_MODEL = 'gemini-2.5-flash-lite';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const GEMINI_PROMPT = `You are a pharmaceutical expert with complete knowledge of medicines worldwide. Analyze this medicine image thoroughly and return a comprehensive JSON object.

Return ONLY valid JSON (no markdown, no extra text) with this exact structure:
{
  "medicine_name": "Full name with strength",
  "generic_name": "Generic/INN name",
  "brand_name": "Brand name if applicable",
  "manufacturer": "Company name",
  "country_of_origin": "Country",
  "batch_number": "Batch/Lot number from label",
  "manufacturing_date": "YYYY-MM-DD or MM/YYYY",
  "expiry_date": "YYYY-MM-DD or MM/YYYY",
  "mrp": "Maximum retail price with currency",
  "barcode": "Barcode or GTIN number",
  "drug_license": "Drug license / registration number",
  "dosage_form": "Tablet / Capsule / Syrup / Injection etc",
  "strength": "e.g. 500mg, 250mg/5ml",
  "pack_size": "e.g. 10 tablets, 100ml",
  "prescription_type": "OTC / Prescription Only / Schedule H / Schedule X etc",
  "active_ingredients": ["list", "of", "active", "ingredients", "with", "amounts"],
  "inactive_ingredients": ["excipients", "if", "visible"],
  "drug_class": "Pharmacological class e.g. NSAID, Antibiotic",
  "therapeutic_category": "e.g. Pain Relief, Antibacterial",
  "mechanism_of_action": "How the drug works in the body",
  "indications": ["What conditions", "it is used for"],
  "contraindications": ["Who should NOT take this"],
  "side_effects_common": ["Common side effects"],
  "side_effects_serious": ["Serious side effects to watch for"],
  "drug_interactions": ["Known drug interactions"],
  "dosage_adults": "Standard adult dosage",
  "dosage_children": "Pediatric dosage if applicable",
  "dosage_elderly": "Special considerations for elderly",
  "storage_conditions": "How to store",
  "special_warnings": ["Important warnings"],
  "pregnancy_category": "Safe/Unsafe/Consult doctor",
  "breastfeeding": "Safe/Unsafe/Consult doctor",
  "driving_alert": false,
  "alcohol_interaction": "Safe/Avoid/Caution",
  "authenticity_assessment": "Genuine / Suspicious / Counterfeit",
  "authenticity_reason": "Why you assessed it this way",
  "red_flags": ["Any visible red flags on packaging"],
  "overall_summary": "2-3 sentence plain English summary for a patient",
  "disclaimer": "Always consult a doctor before taking any medicine"
}

Use null for fields not visible or not applicable. Use empty array [] for empty arrays. Be as detailed and accurate as possible using both the image AND your medical knowledge.`;

// Call Gemini API with base64 image
async function callGeminiAPI(apiKey, base64Image) {
  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { inline_data: { mime_type: 'image/jpeg', data: base64Image } },
          { text: GEMINI_PROMPT }
        ]
      }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 2500 }
    })
  });

  const data = await response.json();

  // Handle API errors
  if (data.error) {
    throw new Error(data.error.message || 'Gemini API error. Check your API key.');
  }

  // Extract text from response
  if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
    throw new Error('Unexpected response from Gemini. Try again.');
  }

  const rawText = data.candidates[0].content.parts[0].text.trim();

  // Parse JSON — strip markdown fences if present
  const cleanText = rawText.replace(/```json|```/g, '').trim();
  return JSON.parse(cleanText);
}