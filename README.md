# brasil-delegua

Validação, formatação e geração de documentos e dados brasileiros (CPF, CNPJ, CNH, PIS, título de eleitor, inscrição estadual, boleto, CEP, telefone, placa, feriados, municípios...), escrito em Delégua e distribuído como pacote da [Pacoteca](https://github.com/DesignLiquido/pacoteca-api) (`brasil`).

Por ser escrito só em Delégua, o mesmo código serve ao `deldel` (o interpretador de Delégua escrito em Delégua, do [delegua-delegua](https://github.com/DesignLiquido/delegua-delegua)) e às demais realizações. A interface segue a do pacote npm [`@designliquido/delegua-brasil`](https://github.com/DesignLiquido/delegua-brasil), que o delegua-node usa para `importar ... de "brasil"`; os algoritmos e as tabelas são os do [`@brazilian-utils/brazilian-utils`](https://github.com/brazilian-utils/brazilian-utils) 2.3.0, que o delegua-brasil usa.

Depende do pacote [`json`](https://github.com/DesignLiquido/json-delegua) (para as consultas na internet).

## Uso

```delegua
importar tudo como brasil de "brasil"

escreva(brasil.cpfValido("529.982.247-25"))                  // verdadeiro
escreva(brasil.formatarCnpj("11222333000181"))                // 11.222.333/0001-81
escreva(brasil.inscricaoEstadualValida("SP", "111111245489")) // verdadeiro
escreva(brasil.formatarMoeda(1234567.891))                    // 1.234.567,89
escreva(brasil.capitalizar("maria dos santos ltda"))          // Maria dos Santos Ltda
escreva(brasil.obterFeriados(2024, "SP")[6]["data"])          // 2024-05-30 (Corpus Christi)
```

## Funções

| Assunto | Funções |
|---|---|
| CPF | `cpfValido`, `formatarCpf(cpf, { "completar" })`, `limparCpf`, `gerarCpf(codigoEstado?)` |
| CNPJ | `cnpjValido(cnpj, { "versao" })`, `formatarCnpj(cnpj, { "completar", "versao" })`, `limparCnpj(cnpj, { "versao" })`, `gerarCnpj({ "versao" })`; versão 2 é o CNPJ alfanumérico |
| CNH, PIS | `cnhValida`, `formatarCnh`, `limparCnh`, `gerarCnh`; `pisValido`, `formatarPis`, `limparPis`, `gerarPis` |
| Título de eleitor | `tituloEleitorValido`, `formatarTituloEleitor`, `limparTituloEleitor`, `gerarTituloEleitor(codigoEstado = "ZZ")` |
| Passaporte, placa, RENAVAM | `passaporteValido`, `formatarPassaporte`, `limparPassaporte`, `gerarPassaporte`; `placaVeiculoValida`, `formatarPlacaVeiculo`, `limparPlacaVeiculo`, `gerarPlacaVeiculo(formato = "LLLNLNN")`, `obterFormatoPlacaVeiculo`; `renavamValido` |
| Inscrição estadual | `inscricaoEstadualValida(uf, inscricao)`, com as regras dos 27 estados |
| Conta bancária | `contaBancariaValida({ "banco", "agencia", "conta", "digito" })`: regras de Banco do Brasil, Itaú, Bradesco, Santander e Caixa; módulo 11 ou 10 nos demais |
| Processo jurídico (CNJ) | `processoJuridicoValido`, `formatarProcessoJuridico`, `limparProcessoJuridico`, `gerarProcessoJuridico({ "ano", "tribunal" })` |
| Natureza jurídica | `naturezaJuridicaValida`, `formatarNaturezaJuridica`, `limparNaturezaJuridica`, `gerarNaturezaJuridica`, `obterNaturezasJuridicas` |
| Boleto | `boletoValido`, `formatarBoleto`, `limparBoleto`, `gerarBoleto`, `obterInfoBoleto` (`{ valorBoleto, dataVencimento, codigoBanco }`; valor em centavos, vencimento `AAAA-MM-DD`) |
| CEP | `cepValido`, `formatarCep`, `limparCep`, `gerarCep`, `obterEnderecoPorCep(cep)`, `obterCepPorEndereco(uf, cidade, logradouro)` |
| Telefone, e-mail | `telefoneValido`, `celularValido`, `telefoneFixoValido`, `formatarTelefone(telefone, { "mascara": "sn" \| "nanp" \| "auto" })`, `limparTelefone`, `gerarTelefone("celular" \| "fixo")`; `emailValido` |
| Moeda | `formatarMoeda(valor, { "precisao": 2 })`, `analisarMoeda(texto)` |
| Estados e municípios | `obterEstados`, `obterCidades(codigoEstado?)` (sem estado, todos os 5570 em ordem alfabética), `obterMunicipioPorCodigo(codigoIbge)` (`[nome, UF]`), `obterMunicipioPorNome(nome, uf)` (código do IBGE) |
| Feriados | `obterFeriados(ano, codigoEstado?)` (`[{ "nome", "data": "AAAA-MM-DD" }]`, de 1900 a 2099), `ehFeriado(data, codigoEstado?)` (data `AAAA-MM-DD` ou `{ "ano", "mes", "dia" }`) |
| Texto | `capitalizar(texto, { "palavrasMinusculas", "palavrasMaiusculas" })` |

### Consultas na internet

`obterEnderecoPorCep` (ViaCEP, Widenet e BrasilAPI, nessa ordem), `obterCepPorEndereco` (ViaCEP) e as funções de município (IBGE) fazem requisições HTTPS pelo programa `curl`, que precisa estar no `PATH`. As mensagens de erro são as do brazilian-utils (`"CEP inválido"`, `"CEP não encontrado em nenhum serviço"`...).

## Conferência com o brazilian-utils

Um gerador de casos compara este pacote com o brazilian-utils em mais de 15 mil chamadas (documentos gerados, alterados e aleatórios; inscrições estaduais por força bruta nos 27 estados; contas dos principais bancos; telefones, e-mails, placas, moeda, feriados de 1900 a 2099, estados e as listas de municípios), com resultado idêntico no `deldel` e no delegua-node, fora as diferenças abaixo.

As tabelas (`fontes/tabelas.delegua`) são geradas por `node ferramentas/gerar-tabelas.mjs` a partir do próprio brazilian-utils.

## Diferenças em relação ao delegua-brasil

- **Corpus Christi** é 60 dias depois da Páscoa (o brazilian-utils 2.3.0 soma 70, o que dá uma data errada).
- **Datas** (feriados, vencimento de boleto) são textos `AAAA-MM-DD`, já que Delégua não tem um tipo de data comum entre as realizações; `ehFeriado` aceita esse texto ou um objeto com `ano`, `mes` e `dia` (como a `Data` do pacote `dados`).
- `obterInfoBoleto` de um boleto inválido lança `"Boleto inválido"` (no delegua-brasil, o erro é do JavaScript).
- Funções a mais em relação ao delegua-brasil, vindas do brazilian-utils: o estado em `gerarCpf`, a versão em `cnpjValido` e `gerarCnpj`, a versão em `celularValido`.
- `formatarProcessoJuridico` segue o padrão do brazilian-utils (`0000000-00.0000.000.0000`), que junta o segmento da justiça e o tribunal.

## Testes

```sh
deldel testar testes        # ou: delegua testar
```

Para o `deldel`, instale (ou ligue) os pacotes [`testes`](https://github.com/DesignLiquido/testes-delegua) e `json` em `pacotes/llvm/`.
