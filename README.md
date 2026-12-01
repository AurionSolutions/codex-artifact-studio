# Artifact Studio para Codex — v0.1.0

Editor visual local inspirado no fluxo de canvas das referências: telas lado a lado, páginas por módulo, reprodução da aplicação real e revisão associada a elementos do projeto. É uma implementação inicial utilizável, não uma extensão oficial da interface do Codex.

## Requisitos

- Node.js 20 ou superior (testado com 22).
- Codex local no ChatGPT desktop ou CLI atualizado; navegador moderno.
- Para previews do seu projeto, um servidor de desenvolvimento local em execução.
- Não há dependências npm nem chave de API. A execução não publica dados na internet.

## 1. Instalação no Codex

Extraia o ZIP em uma pasta permanente, por exemplo `C:\dev\codex-artifact-studio`. Não extraia sobre o repositório que você está editando.

Abra um terminal nessa pasta e execute:

```sh
codex plugin marketplace add .
```

Reinicie o ChatGPT desktop. Abra Plugins, selecione a fonte **Artifact Studio Local** e instale **artifact-studio**. Abra o seu projeto local no Codex e selecione o plugin. A pasta raiz contém `.agents/plugins/marketplace.json`, e a pasta `plugins/artifact-studio` contém o manifesto portátil, MCP stdio e skill. O Codex pode copiar o plugin para seu cache; mantenha a pasta extraída para atualizações.

Se a sua versão não oferecer marketplaces locais, o fallback é registrar o MCP diretamente no Codex:

```sh
codex mcp add artifact-studio -- node "C:/dev/codex-artifact-studio/plugins/artifact-studio/server/mcp.mjs"
```

Troque o caminho pelo caminho absoluto no seu computador (macOS/Linux: `/.../plugins/artifact-studio/server/mcp.mjs`). Reinicie a sessão. O fallback registra as ferramentas MCP, não a skill ou o marketplace.

## 2. Abrir o projeto da conversa

Na conversa do Codex que já está trabalhando no projeto, peça:

> Use Artifact Studio. Identifique a pasta real deste projeto (incluindo a worktree), abra o canvas, detecte o servidor de desenvolvimento e adicione as principais rotas como telas reais. Não crie uma cópia do projeto. Antes de iniciar comandos ou alterar arquivos, peça minha autorização quando necessária.

O Codex deve passar o diretório absoluto ao MCP. Abra a URL privada retornada por `open_studio`. Se o sandbox bloquear o processo em segundo plano, execute diretamente no seu terminal (PowerShell, bash ou equivalente):

```sh
node "C:/dev/codex-artifact-studio/plugins/artifact-studio/server/studio.mjs" --project "C:/dev/meu-projeto" --port 4174
```

Abra a URL completa impressa, incluindo o fragmento depois de `#` (token de acesso). Não compartilhe esse link. Mantenha o terminal aberto; Ctrl+C encerra o servidor manual. Se abriu via MCP, encerre o PID informado pelo MCP usando o gerenciador de tarefas ou terminal. O servidor escuta apenas `127.0.0.1`.

Em outro terminal, execute o comando de desenvolvimento próprio do projeto, por exemplo `npm run dev`, se ele existir. O Studio não adivinha nem instala dependências do projeto. Adicione telas com URLs reais (`http://localhost:5173/painel`, por exemplo). O preview usa iframes e precisa aceitar incorporação; algumas políticas de autenticação, cookies e CSP podem impedir isso. Nesses casos use Reproduzir para abrir a URL diretamente.

## 3. Operação

- **+ Página**: agrupe telas em módulos; **+ Tela**: registre URL, nome e tamanho do viewport. Arraste o cabeçalho para mover, use zoom, reprodução e tela cheia.
- **Review**: selecione a tela e escreva um comentário. O Codex consegue consultar os comentários persistidos no mesmo projeto. Clique em Copiar pedido para o Codex e cole na conversa ativa, ou peça diretamente "resolva os comentários pendentes do Artifact Studio". Não existe envio automático para o chat nativo.
- **Código**: escolha um arquivo na lista, edite e salve. O Studio escreve no arquivo real com backup e hash de concorrência. Se o Codex alterou o arquivo após a leitura, reabra e reconcilie; não sobrescreva o trabalho do outro.
- **Histórico**: restaure alterações feitas pelo Studio quando o conteúdo atual ainda corresponde à revisão. Alterações feitas fora do Studio não são registradas no histórico; use Git para isso.
- **Previews**: frameworks com HMR atualizam normalmente; para projetos estáticos ou sem HMR use o botão de recarregar previews. Os arquivos abertos no editor são consultados a cada 1,8 s; novas entradas na lista de arquivos exigem o botão de atualizar.

## 4. Inspeção e edição visual opt-in

O Studio não injeta código em aplicações arbitrárias. Para selecionar elementos na tela e alterar texto ou CSS, integre uma pequena ponte apenas no ambiente de desenvolvimento:

1. Copie `plugins/artifact-studio/public/bridge.js` para a pasta pública do seu projeto (ou importe o script em um ponto de entrada exclusivamente de desenvolvimento).
2. Configure a origem exata do Studio, usando sua porta real. O exemplo usa 4174:

```html
<script>window.ARTIFACT_STUDIO_ORIGIN = 'http://127.0.0.1:4174';</script>
<script src="/bridge.js"></script>
```

3. Marque elementos com o arquivo de origem e um ID estável. Exemplo HTML:

```html
<h1 data-artifact-id="dashboard-title"
    data-artifact-source="src/index.html"
    data-artifact-style="src/visual.css">Meu painel</h1>
```

Em JSX os atributos `data-*` são iguais; indique, por exemplo, `src/pages/Dashboard.tsx`. Crie e importe `src/visual.css` depois dos estilos base. Para projetos com CSP estrita configure a origem por um script local externo, não relaxe CSP globalmente.

4. Ative **Inspecionar** no canvas, clique no elemento e escolha **Editar texto no arquivo** ou **Editar estilo no CSS**. Texto só é substituído se ocorrer literalmente uma única vez no arquivo; expressões, traduções e valores computados devem ser alterados no editor ou pelo Codex. Não é um parser de JSX. CSS insere uma regra marcada, com seletor `[data-artifact-id="..."]`, em uma folha real existente. A cascata pode exigir ajuste de especificidade. Use IDs únicos e simples.

Propriedades visuais disponíveis: color, background-color, font-size, font-weight, padding, margin, gap, border-radius, width, height, text-align, display, justify-content, align-items. O editor valida os caracteres e a lista de propriedades, não toda a semântica CSS. Não inclui drag-and-drop de componentes internos ou edição estrutural de JSX.

## 5. Teste imediato sem Codex

No diretório extraído, abra dois terminais:

Terminal 1:
```sh
node demo/serve.mjs
```

Terminal 2:
```sh
node demo/seed.mjs
node plugins/artifact-studio/server/studio.mjs --project demo --port 4174
```

Abra a URL com o token impressa no segundo terminal. Há duas telas demonstrativas inspiradas nas imagens: Painel e Review. Ative Inspecionar, clique no título Painel acadêmico, altere texto ou cor e confira o arquivo `demo/index.html` ou `demo/visual.css`. Os dados e telas são fictícios; não são arquivos do seu projeto original.

Testes automatizados:
```sh
cd plugins/artifact-studio
npm test
```

## 6. Arquitetura e limites

```text
Codex (conversa e projeto ativos)
     | MCP stdio + skill
     v
core.mjs ────────────── Arquivos do projeto real
     ^                       ^
     | API local             | servidor dev / HMR
Studio no navegador ─── iframes das rotas reais
     |
     └─ .codex-artifacts/state.json + backups no projeto
```

A fonte de verdade é o diretório explicitamente selecionado, nunca uma cópia de design. O Codex e o Studio devem usar a mesma worktree. O MCP não recebe histórico da conversa, nem controla a janela nativa do Codex. A interface é uma janela local independente, não um painel nativo acoplado. Não há sincronização de sessão entre computadores, colaboração online, publicação ou exportadores de Docs/Slides/Sheets nesta versão.

O estado e os backups ficam em `.codex-artifacts/` no projeto. Adicione esse diretório ao `.gitignore` do projeto (o pacote inclui um exemplo). O servidor limita o editor a extensões de texto selecionadas, arquivos existentes de até 1 MB, caminhos sem links simbólicos e sem diretórios ocultos; isso não é uma detecção infalível de segredos. Use apenas projetos e servidores locais confiáveis. O token protege a API HTTP local, mas não substitui permissões do sistema operacional. O MCP recebe caminhos absolutos escolhidos pelo usuário e opera com as permissões do processo. Não é adequado para expor em rede ou usar em multiusuário. O bloqueio e hash reduzem conflitos, mas não oferecem transações atômicas com editores externos; mantenha Git e backups independentes. Não existe recuperação automática de lock após encerramento abrupto (veja mensagem de erro).

A integração com o aplicativo Codex desktop precisa ser validada na sua instalação; o ambiente de desenvolvimento não tinha o aplicativo Codex instalado. A implementação MCP usa JSON-RPC stdio, sem SDK externo, e foi testada com chamadas diretas ao processo.

Referências: https://developers.openai.com/plugins/build/plugins ; https://developers.openai.com/plugins/deploy/desktop-only ; https://developers.openai.com/plugins/build/chatgpt-ui

### Resultado dos testes desta entrega

6 testes Node.js passaram: gravação e restauração, edição CSS, persistência do canvas, bloqueio de caminhos inválidos, API HTTP autenticada e MCP stdio. A tentativa de teste visual automatizado em Chromium foi bloqueada por política do ambiente (`ERR_BLOCKED_BY_ADMINISTRATOR` ao abrir localhost); a interação visual não foi validada de ponta a ponta. A instalação no Codex desktop também não foi testada.
