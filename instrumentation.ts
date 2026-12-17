import type { Instrumentation } from 'next';

// Fallos del lado del servidor (al armar una página o responder una petición): se anotan
// en el mismo registro que ve la dueña en Salud del panel.
export async function register() {}

export const onRequestError: Instrumentation.onRequestError = async (err, request) => {
  const { enviarError } = await import('./lib/errores');
  const error = err instanceof Error ? err : new Error(String(err));
  const digest = (error as Error & { digest?: string }).digest;
  const mensaje = `${error.name}: ${error.message}${digest ? ` (ref. ${digest})` : ''}`;
  const esQa = process.env.VERCEL_ENV !== 'production';
  await enviarError('servidor', mensaje, request.path, null, esQa);
};
