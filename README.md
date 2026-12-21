# Alfabetiza Israel

Aplicativo web **PWA *mobile-first*** (100% *client-side* e *offline-first*) para apoiar a alfabetização de crianças de 5 anos por meio de consciência e síntese silábica.

## Recursos principais

- **Tipografia 100% letra bastão (CAIXA ALTA)** nas telas infantis, com fonte geométrica (`Lexend`) embutida para funcionar offline.
- **3 níveis de progressão:**
  1. **Nível 1:** Palavras de 2 sílabas simples (CV).
  2. **Nível 2:** Palavras de 3 sílabas simples (CV).
  3. **Nível 3:** Palavras de 2 ou 3 sílabas com **1 sílaba intrusa**.
- **Apoio auditivo (`Web Speech API` + `Web Audio API`):**
  - Lê automaticamente o nome da figura ao exibir e sempre que a criança toca na imagem.
  - Ao errar, lê em voz alta a combinação montada (ex.: *"labo"*) e mantém as peças para autocorreção.
  - Ao acertar, destaca e lê sílaba por sílaba antes da palavra completa (combatendo leitura global).
- **Área dos Pais (protegida por conta simples de matemática):**
  - Cadastro e edição de palavras direto pelo celular (com emoji ou foto da galeria/câmera redimensionada e comprimida localmente).
  - Ajuste fino de pronúncia por sílaba e por palavra com botão de teste imediato.
  - Seleção de voz `pt-BR`, velocidade da fala, tamanho da rodada e backup/restauração em `.json`.

## Desenvolvimento local

```bash
npm install
npm run dev
```

## Testes e build de produção

```bash
npm run test
npm run build
```

## Como instalar no celular (sem loja de apps)

Como é um PWA estático (sem servidor), basta publicar a pasta `dist/` em qualquer hospedagem HTTPS gratuita:

- **Vercel:** importe o repositório e o Vite já é detectado automaticamente (`npm run build` → `dist`).
- **GitHub Pages:** publique o conteúdo de `dist/` (o projeto já usa `base: './'`).

Depois de abrir o endereço no celular uma única vez:
- **Android (Chrome):** toque no banner **Instalar** na tela inicial ou no menu `⋮` → **Instalar app**.
- **iPhone / iPad (Safari):** toque em **Compartilhar** → **Adicionar à Tela de Início**.

Após instalado, o app funciona **100% offline**.
