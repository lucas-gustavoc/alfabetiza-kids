# Resumo do Projeto — App de Alfabetização Infantil

Documento sintético com as decisões pedagógicas e técnicas iniciais para servir de insumo no planejamento do aplicativo.

---

## 1. Visão Geral do Projeto
* **Objetivo:** Aplicativo web simples, de uso exclusivamente doméstico, para apoiar o processo de alfabetização de uma criança de 5 anos.
* **Mecânica principal:** A partir de uma imagem, a criança deve selecionar e juntar as sílabas corretas para formar o nome correspondente (foco em consciência e síntese silábica).
* **Execução:** Roda diretamente no navegador do celular (sem servidor, sem banco de dados externo e sem necessidade de publicação em lojas), podendo ser adicionado à tela inicial.

---

## 2. Diretrizes Pedagógicas
* **Tipografia:** Uso exclusivo de letra bastão (caixa alta).
* **Apoio sonoro:** Áudio sintetizado pelo próprio navegador (**Web Speech API**) ao tocar em cada sílaba e, opcionalmente, na imagem para ouvir o nome da palavra.
* **Feedback auditivo do erro:** Em vez de apenas bloquear encaixes incorretos, o app deve ler em voz alta a combinação montada pela criança (ex.: ler *"labo"* ao inverter *BOLA*), estimulando a autocorreção pelo som.
* **Progressão em 3 níveis:**
  1. **Nível 1:** Palavras de 2 sílabas simples (consoante + vogal), apenas com as sílabas corretas embaralhadas.
  2. **Nível 2:** Palavras de 3 sílabas simples.
  3. **Nível 3:** Sílabas corretas misturadas com 1 sílaba intrusa.
* **Cuidado com a leitura global:** Ao concluir a palavra, destacar visual ou sonoramente a construção completa para evitar mera memorização de blocos prontos.

---

## 3. Gestão de Conteúdo e Dados (Decisões Definidas)
* **Pacote inicial:** O app já nasce com uma base fixa de 20 a 30 palavras simples e concretas (evitando encontros consonantais, dígrafos ou sons nasais no início).
* **Sem edição manual de código:** Não haverá fluxo de editar arquivos JSON/HTML no computador para adicionar novas palavras.
* **Área dos Pais:** Interface interna no próprio app (com proteção simples contra toques acidentais da criança) para cadastrar, editar e gerenciar lições direto pelo celular.
* **Persistência local:** Armazenamento via `localStorage` do navegador, acompanhado de uma opção de **exportar/importar backup em `.json`** para evitar perda de dados caso o cache seja limpo ou ao trocar de aparelho.
* **Ajuste fino de pronúncia (opção avançada):** Dentro da Área dos Pais, incluir um campo avançado opcional para customizar o texto enviado ao sintetizador de voz quando uma sílaba isolada soar estranha (ex.: exibir `BO` na tela, mas instruir a voz a ler `"bó"`).
* **Imagens leves:** Uso de figuras nativas do sistema (emojis) ou upload de fotos da galeria redimensionadas/comprimidas localmente antes de salvar no navegador.