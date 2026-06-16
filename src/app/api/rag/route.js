import { NextResponse } from 'next/server';

// Hard-coded key for immediate testing ONLY
// ⚠️ WARNING: Please DELETE this key from Groq console after your project presentation!
const GROQ_API_KEY = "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"; 

let medicalContext = "";

export async function POST(req) {
  try {
    const body = await req.json();
    const { query, documents, context } = body;

    // 1. Handle Document Ingestion
    if (documents) {
      medicalContext = Array.isArray(documents) ? documents.join('\n\n') : String(documents);
      return NextResponse.json({ success: true });
    }

    const injectedContext = typeof context === 'string' && context.trim() ? context : medicalContext;

    // 2. Check Query Payload
    if (!query) {
      return NextResponse.json(
        { error: 'Missing query payload.' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an elite Preventive Medicine Expert. Ground every response in the medical context provided.
    Output must include: CAPITALIZED CLINICAL HEADERS, BULLETED CASE ANALYSIS, NUMBERED DIAGNOSTIC/PREVENTION MILESTONES, STRUCTURED RISK CONCLUSIONS.
    INJECTED HEALTH CONTEXT: ${injectedContext || 'General evidence-based preventive medicine principles.'}`;

    console.log("--> Step 1: Query received. Connecting to Groq API...");

    // 3. API Call with Network Error Catch & Timeout
    let response;
    try {
      // Adding a 15-second timeout in case the connection hangs
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: query },
          ],
          temperature: 0.0,
          top_p: 0.75,
          max_tokens: 1000,
        }),
        signal: controller.signal // Attaching the timeout
      });

      clearTimeout(timeoutId); // Clear timeout if successful
      console.log("--> Step 2: Groq API responded with status:", response.status);

    } catch (networkError) {
      console.error("--> FETCH FAILED:", networkError.message);
      // This specifically catches the "fetch failed" network error
      return NextResponse.json(
        { error: `Network connection failed. Please turn off VPN or check internet. Details: ${networkError.message}` },
        { status: 502 }
      );
    }

    // 4. Handle Data and API Errors
    const data = await response.json();
    
    if (!response.ok) {
      console.error("--> Groq API Internal Error:", data);
      return NextResponse.json(
        { error: data.error?.message || 'Model inference failed.' },
        { status: response.status }
      );
    }

    // 5. Send Successful Response
    console.log("--> Step 3: Sending response back to frontend.");
    const output = data.choices?.[0]?.message?.content || '';
    return NextResponse.json({ payloadResponse: output });

  } catch (err) {
    console.error("--> Unexpected Server Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}