/** Verdadeiro na versão do GitHub Pages: sem API nem banco, tudo fica no navegador. */
export const isStatic = () => process.env.NEXT_PUBLIC_STATIC === "1";
