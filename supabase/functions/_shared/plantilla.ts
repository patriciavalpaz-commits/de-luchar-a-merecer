// Plantilla de correo de la marca, compartida por avisos-correo y admin-acciones.
// Colores de la marca (tokens del correo: los clientes de correo no leen variables CSS).
export const C = { fondo: '#FAF5EE', tarjeta: '#FFFDF9', borde: '#E6D8C3', texto: '#231F20', suave: '#5E5550', ciruela: '#5B2346', ambar: '#8F5C0E' };

export function boton(texto: string, url: string): string {
  return `<a href="${url}" style="display:inline-block;background:${C.ambar};color:#FFFFFF;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:999px;font-size:16px">${texto}</a>`;
}

export function plantilla(
  titulo: string,
  parrafos: string[],
  accion?: { texto: string; url: string },
  nota?: string,
  pie = 'Te escribimos porque tienes una suscripción a Mi Refugio. ¿Dudas? Responde este correo.',
): string {
  return `<!doctype html><html lang="es"><body style="margin:0;background:${C.fondo};font-family:Montserrat,Arial,sans-serif;color:${C.texto}">
<div style="max-width:520px;margin:0 auto;padding:32px 16px">
  <p style="margin:0 0 16px;font-family:Georgia,serif;font-size:18px;color:${C.ciruela}">De Luchar a <em>Merecer</em></p>
  <div style="background:${C.tarjeta};border:1px solid ${C.borde};border-radius:20px;padding:24px">
    <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;line-height:1.25;color:${C.texto}">${titulo}</h1>
    ${parrafos.map((p) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.6">${p}</p>`).join('')}
    ${accion ? `<p style="margin:24px 0 8px">${boton(accion.texto, accion.url)}</p>` : ''}
    ${nota ? `<p style="margin:16px 0 0;font-size:14px;line-height:1.5;color:${C.suave}">${nota}</p>` : ''}
    <p style="margin:24px 0 0;font-family:Georgia,serif;font-style:italic;font-size:18px;color:${C.ciruela}">Con cariño, Lía</p>
  </div>
  <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:${C.suave}">${pie}</p>
</div></body></html>`;
}
