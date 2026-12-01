# Artifact Studio para Codex — v0.2.0

Canvas local de projetos web, inspirado no fluxo de navegação das referências do Claude Design: páginas, telas reais, revisão e editor de arquivos. O projeto real (ou worktree) é a fonte de verdade. O Studio não usa APIs de IA para suas operações locais.

## Instalação ou atualização

Requisitos: Node.js 20+, Codex desktop atualizado e execução local. Nenhuma dependência npm obrigatória.

1. No Codex, abra Plugins → Adicionar marketplace, e use `https://github.com/AurionSolutions/codex-artifact-studio`. Deixe os caminhos esparsos vazios. Após publicar esta versão no repositório, atualize o marketplace e o plugin.
2. Alternativamente, na raiz deste pacote: `codex plugin marketplace add .`. Instale Artifact Studio no marketplace.
3. Autorize os hooks do plugin apenas se desejar inicialização local automática. Eles detectam projetos web e preparam o servidor; não executam npm, não alteram o código e não abrem Chrome/Edge automaticamente. Se estiver usando a versão anterior, encerre o servidor antigo antes de abrir esta versão.

### Uso preferencial no navegador interno do Codex

Na conversa do projeto, peça: **Abra o Artifact Studio deste projeto no navegador integrado do Codex. Reutilize a aba e o servidor existentes.** Se necessário, mencione `@Browser`. O agente deve chamar `open_studio` uma única vez, com a pasta absoluta da sessão e, se já conhecida, a URL do frontend. Não precisa pesquisar logs nem mapear manualmente as rotas. A URL privada contém um token após `#`; não publique nem compartilhe esse endereço.

A interface do Studio continua sendo servida localmente em `127.0.0.1`; o navegador integrado do Codex pode renderizá-la como uma aba junto à conversa, quando o host disponibilizar Browser e permitir acesso local. Se não oferecer essa ferramenta, o agente fornece a URL privada para abertura manual. Não há API pública confirmada para criar uma categoria própria na barra lateral do Codex ou para forçar abertura automática de abas por hook. Não há integração MCP Apps visual nativa nesta versão. A navegação interna ainda precisa ser testada no Codex do usuário.

Abertura manual, sem agente (a partir do pacote):

```sh
node plugins/artifact-studio/server/launcher.mjs --project /caminho/para/projeto
```

O comando imprime a URL e reutiliza a instância existente. Para abertura no navegador padrão do sistema, use explicitamente `--external-browser`. O hook também aceita a variável `ARTIFACT_STUDIO_EXTERNAL_BROWSER=1` para optar por abertura externa automática (não recomendada para quem usa o navegador interno). Se o sandbox bloquear processos de fundo, rode o comando no terminal local. Para fechar, encerre o processo correspondente pelo gerenciador de tarefas; o PID consta no arquivo `.codex-artifacts/runtime-v020.json`. Não remova metadados de um Studio em execução.

## Interface e uso

- **Canvas**: seletor de páginas no topo, controles compactos, pan/zoom, telas arrastáveis, reprodução e atualização manual. Iframes existentes são preservados durante zoom e sincronização; prévias fora da área visível carregam sob demanda. Consultas periódicas são reduzidas quando a aba está oculta. A quantidade de aplicações efetivamente abertas ainda afeta CPU/memória.
- **Arquivos**: explorador hierárquico com pesquisa, pastas expansíveis, abas de código, números de linha e Ctrl/Cmd+S. O editor de texto não é o motor Monaco/VS Code e não inclui IntelliSense, terminal ou edição multi-cursor.
- **Rotas**: descoberta local limitada de Next, SvelteKit, Nuxt, HTML e padrões convencionais de SPA; rotas dinâmicas ou geradas em runtime podem precisar de cadastro manual. Para frameworks com servidor dev, informe a URL local correta no menu de importação uma vez. O Studio não adivinha portas nem inicia scripts sem autorização. HTML estático pode ser servido automaticamente em uma origem separada. Novas rotas são adicionadas periodicamente quando uma origem conhecida está salva. Remoções manuais podem reaparecer se ainda forem detectadas.
- **Site online**: adicione explicitamente uma URL HTTPS pública. É somente visualização e fica isolada do editor/bridge. Sites que impedem iframe podem precisar ser abertos diretamente em outra aba. Não edita o código remoto sem o repositório local correspondente.
- **Review**: adicione comentários ligados a uma tela e, se disponível, ao elemento selecionado. O Codex lê comentários pelo MCP, ou use Copiar pedido para enviar na conversa. Não envia mensagens automaticamente ao chat.
- **Histórico**: backups e verificação de hash antes de editar/restaurar arquivos reais. O histórico cobre mudanças feitas pelo Studio, não edições externas. Use Git para histórico completo.

## Segurança e limites

O token autentica a API em loopback; não exponha o Studio à rede. Os dados locais ficam em `.codex-artifacts/`; inclua essa pasta no `.gitignore` de cada projeto. O editor restringe caminhos, links simbólicos, extensões e tamanho de arquivo. Não é um isolamento multiusuário ou detector completo de segredos. O MCP usa as permissões do processo e o diretório explicitamente escolhido. O plugin não lê o histórico da conversa e não controla a janela nativa. A abertura automática do servidor exige hook autorizado e só se aplica a projetos web detectáveis; a abertura da aba interna depende do Codex. O plugin não modifica CSP de produção nem instala dependências do projeto. Mantenha Git e backups independentes.

## Inspeção e edição visual opt-in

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

## Teste imediato sem Codex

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

## Validação desta versão

Consulte `TESTES.txt` para o resultado dos testes Node. Os testes cobrem persistência, proteção de arquivos, HTTP autenticado, MCP, descoberta, preview estático, reutilização de instância, hook, árvore de arquivos e sincronização de rotas. O código do cliente passa por verificação de sintaxe. Teste visual de ponta a ponta no Chromium e instalação/Browser no Codex desktop não foram validados neste ambiente. Não foram medidos ganhos de RAM, CPU ou tempo de abertura.

Documentação oficial: https://developers.openai.com/plugins/build/plugins ; https://developers.openai.com/plugins/build/chatgpt-ui ; https://developers.openai.com/plugins/build/extensions ; https://developers.openai.com/training/walkthroughs/using-your-computer-and-browser
