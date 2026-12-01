/**
 * Parses a card balance from a Web NFC NDEF message.
 * Expects a text record such as "BAL:250.50" or a plain numeric text record.
 */
export function parseBalanceFromNDEFMessage(message) {
  if (!message?.records?.length) return null;

  try {
    for (const record of message.records) {
      if (record.recordType === "text" && record.data) {
        const text = textDecoder(record).trim();
        if (!text) continue;

        const match = text.match(/BAL:\s*([0-9]+(?:\.[0-9]+)?)/i);
        if (match) {
          const parsed = parseFloat(match[1]);
          if (Number.isFinite(parsed) && parsed >= 0) return parsed;
        }

        const num = Number(text);
        if (Number.isFinite(num) && num >= 0) return num;
      }
    }
  } catch (e) {
    console.error(e);
  }
  return null;
}

function textDecoder(record) {
  if (!record?.data) return "";
  const decoder = new TextDecoder(record.encoding || "utf-8");
  return decoder.decode(record.data);
}
