// Onde ficam imagens e modelos 3D enviados. Nas cenas eles aparecem como /_blob/<referência>, que no Claude já é um endereço de verdade.
// No site, supabase/arquivos.js entra no lugar deste: os arquivos são privados, e cada um só abre o que a conta dele pode ver.
export const endereco = async ref => ref;
export async function baixa(ref) { const r = await fetch(ref); if (!r.ok) throw Error(`arquivo ${r.status}`); return r.blob(); }
