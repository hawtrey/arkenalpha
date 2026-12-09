const MAILPIT = "http://127.0.0.1:54324/api/v1";
const ATTEMPTS = 20;
const WAIT_MS = 500;

interface Listing {
  messages: { ID: string }[];
}

/** Espera el correo más reciente enviado a `to` y devuelve el enlace de verificación. */
export async function verificationLink(to: string): Promise<string> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const listing = (await (await fetch(`${MAILPIT}/search?query=to:${to}`)).json()) as Listing;
    const id = listing.messages[0]?.ID;
    if (id) {
      const mail = (await (await fetch(`${MAILPIT}/message/${id}`)).json()) as { HTML: string };
      const link = mail.HTML.match(/href="([^"]*verify[^"]*)"/)?.[1];
      if (link) return link.replaceAll("&amp;", "&");
    }
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
  }
  throw new Error(`No ha llegado ningún correo a ${to}`);
}

/** Borra el buzón para que el siguiente correo sea el que se espera. */
export async function clearMailbox(): Promise<void> {
  await fetch(`${MAILPIT}/messages`, { method: "DELETE" });
}
