# Combustível mais barato na cidade

Abra `dist/index.html` no navegador. Importe um CSV local separado por ponto e vírgula com o cabeçalho `municipio;combustivel;posto;preco;data;uf`. Informe preços numéricos, datas válidas no formato `AAAA-MM-DD` e siglas de UF. Filtre os registros por localidade ou combustível; eles aparecem em ordem decrescente de data. Quando o filtro contém uma única UF, município e combustível, o menor preço considera todos os registros filtrados, inclusive históricos.

Os dados são fornecidos pelo usuário e não são verificados. Confira data, local e combustível antes de comparar. Arquivos no formato anterior, sem a coluna `uf`, continuam sendo exibidos, mas não geram comparação de menor preço. A integração e atualização automática com a ANP continuam pendentes. Os dados ficam em memória e desaparecem ao recarregar a página.

Projeto estático sem dependências. Para testar, execute `node --test tests/*.test.js`. O planejamento local fica em `docs/`, pasta ignorada pelo Git.
