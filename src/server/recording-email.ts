export async function notifyRecordingSaved(recordingId: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.DEMONICUTE_REPLAY_EMAIL_FROM?.trim();
  const to = process.env.DEMONICUTE_REPLAY_EMAIL_TO?.trim();
  if (!apiKey || !from || !to) return;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `demonicute-replay/${recordingId}`,
      },
      body: JSON.stringify({
        from, to: [to],
        subject: 'Demonicute: un nuovo replay è disponibile',
        text: 'Una partita è terminata. Su Windows, avvia Scarica replay Demonicute per salvare il file nella cartella demo_due.',
      }),
    });
    if (!response.ok) console.error(`Invio email replay non riuscito (HTTP ${response.status}).`);
    await response.body?.cancel();
  } catch {
    console.error('Invio email replay non riuscito.');
  }
}
