# Artifact Studio 0.5.0 — Codex

Canvas local para revisar aplicações web reais, com ferramentas MCP, comentários ancorados, edição de arquivos e organização automática de rotas. O Studio é uma ferramenta do projeto, não uma cópia da aplicação. A execução normal não requer dependências npm nem API de IA.

## Atualizar uma instalação existente (Windows)

1. Faça commit ou stash de alterações locais no repositório **do plugin** (não no projeto Gemini). A atualização não deve substituir mudanças feitas no GitHub.
2. Aplique `Artifact-Studio-v0.4.0.patch` na raiz da cópia Git da versão 0.3.0:

```powershell
# ajuste o caminho para onde o patch foi baixado
$patch = "$HOME\Downloads\Artifact-Studio-v0.4.0.patch"
git apply --check $patch
if ($LASTEXITCODE -eq 0) { git apply $patch }
git status
```

Se `git apply --check` falhar, não prossiga à força: compare as alterações ou use o ZIP para revisar os arquivos. Preserve a pasta `.git` e os metadados `.codex-artifacts` do projeto em que trabalha. Não faça commit de tokens/runtime.

```powershell
git add README.md TESTES.txt plugins/artifact-studio
git commit -m "feat: Artifact Studio 0.4.0"
git push origin main
```

Atualize o marketplace instalado no Codex pela interface de Plugins (ou por `codex plugin marketplace upgrade`, se disponível na sua versão). Reinicie o Codex e feche a aba antiga do Studio. Se o Studio antigo foi iniciado em um terminal, encerre **esse terminal** com Ctrl+C. A versão 0.5.0 usa `runtime-v050.json` e não reutiliza servidores de versões anteriores. O título do novo editor mostra **Artifact Studio 0.5**; se não mostrar, você ainda está usando a instalação antiga. Não mate todos os processos Node, pois isso interromperia também o frontend e o backend.

## Primeira abertura

Instale o marketplace a partir de `https://github.com/AurionSolutions/codex-artifact-studio`. Caminhos esparsos: vazio. Requer Node.js 20 ou superior (22 recomendado). Abra a conversa do projeto e peça somente:

> Abra o Artifact Studio 0.5 do projeto atual no navegador integrado. Reutilize a instância. Use a URL do frontend já conhecida e não analise nem altere o projeto.

O hook SessionStart opcional prepara o Studio automaticamente, após aprovação no Codex. A Skill instrui a não investigar o projeto para abrir. A aba integrada depende dos controles disponíveis no host; não há API pública confirmada para registrar categoria nativa na barra lateral do Codex, remover a barra de endereço do navegador embutido ou enviar uma mensagem para a conversa ativa. O Studio não modifica o aplicativo Codex, não injeta código nele e não abre Chrome/Edge automaticamente.

## Seu projeto Gemini: diagnóstico de preview

A URL do frontend é distinta da URL do Studio. No caso informado, `http://localhost:3002/` é o frontend e `G:\Gemini Sistema` é o projeto que contém `frontend` e `backend`. Não use a porta aleatória exibida no endereço do Studio para as páginas do canvas.

1. Em PowerShell, confira se o frontend responde: `Test-NetConnection 127.0.0.1 -Port 3002` e `Invoke-WebRequest http://localhost:3002/ -UseBasicParsing`.
2. Se não responder, inicie o servidor de desenvolvimento existente conforme as instruções **do Gemini**. O Studio não inicia scripts desconhecidos nem altera a configuração automaticamente.
3. No Studio, clique no indicador de conexão ou em **+ → Configuração de preview**. Informe `http://localhost:3002/` e a pasta `frontend` (ou `.` se abriu diretamente dentro do frontend). Confirme e reutilize o servidor.
4. O proxy local é padrão, em origem separada. Ele verifica a resposta do servidor pelo Node e encaminha requests HTTP para um destino local fixo. Também tenta `localhost` e `127.0.0.1` na mesma porta. Não altera arquivos nem remove autenticação. Se a aplicação restringir a incorporação, o Studio mostra diagnóstico em vez de uma tela cinza.
5. **Somente para seu frontend local de desenvolvimento**, se o diagnóstico apontar `X-Frame-Options` ou `frame-ancestors`, autorize a opção de incorporação do proxy. Ela remove apenas essas restrições das respostas servidas pelo proxy; não modifica o servidor original ou o CSP restante. Nunca use isso para contornar restrições de sites externos. A autenticação continua necessária; o proxy não compartilha automaticamente uma sessão já aberta em outra origem.
6. Se a aplicação depender de URLs absolutas, cookies com domínio específico, WebSocket/HMR ou validação de origem, o proxy pode não funcionar integralmente. Desative-o para testar preview direto ou abra a rota original pelo botão da tela. O proxy não implementa upgrade WebSocket nesta versão. O Codex pode ter políticas próprias de localhost/iframe que nem o proxy consegue resolver.

A captura estática é opcional: na pasta `plugins/artifact-studio`, execute `npm install --no-save playwright` e `npx playwright install chromium` (somente se desejar). Use o ícone de câmera no cabeçalho da tela. Captura local, sem importar cookies de sessão, não interativa, mantida na memória da aba. Não captura sites online por meio do proxy. Um site externo continua sujeito às regras de incorporação do próprio site.

## Canvas e navegação

- O seletor superior agrupa todas as telas pelas páginas/módulos do canvas. Somente a tela selecionada é montada; trocar a seleção desmonta o iframe anterior para evitar que projetos com muitas rotas consumam memória e CPU em segundo plano.
- O seletor de autenticação associa um perfil nomeado à tela atual. O Studio persiste somente o nome, o prefixo (`Bearer`, por exemplo) e a associação da tela. O token fica apenas na memória do processo local e precisa ser recadastrado após reiniciar o Studio.
- Cada perfil autenticado usa um proxy de loopback próprio. Isso isola cookies entre usuários e injeta o cabeçalho `Authorization` somente no frontend local fixo configurado para o projeto. Tokens não são colocados em URLs, no estado do canvas, no repositório ou na resposta da API.
- A configuração pertence à raiz do projeto e fica em `.codex-artifacts/state.json`; por isso, outro chat que abrir a mesma pasta reutiliza telas, grupos, preview, perfis e associações. Outra pasta recebe um estado independente.
- **+ → Exportar configuração** baixa um arquivo `*.artifact-studio.json`. **Importar configuração** mescla esse arquivo de forma idempotente em outro projeto. O arquivo contém telas, agrupamentos, preview e metadados dos perfis, mas nunca contém os tokens; as credenciais precisam ser digitadas novamente na sessão de destino.
- O botão **Tela cheia** solicita ao navegador integrado a Fullscreen API. O navegador exige um clique do usuário e pode exibir seu próprio aviso; o Studio não consegue conceder a si mesmo permissão permanente nem remover por código a barra externa do Codex.

- Roda do mouse ou Ctrl+roda: zoom centrado no cursor (8–200%). Shift+roda desloca horizontalmente.
- Botão central pressionado + arrastar, Espaço+arrastar ou ferramenta Mão (H): pan. Em modo seleção, arraste área vazia para navegar; os iframes ficam protegidos por uma camada de seleção. Em modo Reproduzir, o iframe recebe os gestos do navegador e a página; saia desse modo para usar os gestos do canvas sobre ela.
- V: seleção; H: mão; C: comentário; 0: enquadrar. Duplo clique no cabeçalho ou na superfície em seleção enquadra a tela. Esc retorna à seleção.
- Arraste o cabeçalho de uma tela. Bordas e centros próximos encaixam com linhas magnéticas (7 px na entrada, 15 px na saída, em pixels da tela). Alt desativa temporariamente o snap. O posicionamento é persistente.
- O fundo usa pontos discretos, sem barras de rolagem no canvas. Os painéis podem rolar independentemente; ficam recolhidos por padrão. A interface tem ícones SVG com traço de 2 px e tipografia maior. Os cabeçalhos e controles não são escalados junto com a aplicação.
- O menu de páginas organiza a navegação. Importações grandes (>12 rotas) em um projeto novo são agrupadas por módulo. Para projetos já existentes, use **+ → Organizar rotas por módulo** (com confirmação; reorganiza posições, preserva IDs e comentários). Rotas estáticas são detectadas localmente; rotas dinâmicas exigem parâmetros reais. Não inventamos dados de login.

## Comentários e edição

Escolha C e clique no ponto da tela. O pin aparece imediatamente e o balão abre; escreva e salve. A opção **Copiar pedido ao Codex** é desmarcada por padrão; se marcada, copie a solicitação para colar no chat. O MCP fornece `list_comments` e `resolve_comment`. Não há envio automático à conversa. Use o pin para reabrir, copiar ou resolver o comentário. A posição é normalizada em relação à tela. Com bridge configurada, o modo Inspecionar identifica elementos com metadados explícitos e pode editar texto/CSS compatíveis (com hash e backup). Não há mapeamento universal DOM→código.

O modo Código abre o explorador hierárquico. Selecione um arquivo real: há abas, números de linha, destaque de sintaxe básico local e Ctrl+S. É um editor leve, não o Monaco/VS Code completo; não oferece IntelliSense, refatoração automática ou análise semântica. O modo visual permanece separado. Arquivos acima de 200 KB usam texto simples para evitar processamento excessivo.

## Teste independente

No PowerShell, entre no repositório do plugin antes de executar os comandos:

```powershell
cd "$HOME\codex-artifact-studio"
node plugins/artifact-studio/server/studio.mjs --project demo --port 4174
```

O demo HTML novo é servido automaticamente em uma origem local separada. Abra a URL completa gerada (inclui token). Se tiver executado `demo/seed.mjs` em versões anteriores, os frames salvos podem apontar à porta 4173; nesse caso inicie `node demo/serve.mjs` em outro terminal ou use Configuração de preview. Para a primeira validação com um projeto real, pode usar `node plugins/artifact-studio/server/launcher.mjs --project "G:\Gemini Sistema"` e configurar `http://localhost:3002/` na interface.

## Testes e limites

```powershell
cd plugins/artifact-studio
npm test
```

Os 23 testes direcionados da versão 0.5 passaram no Node, com um teste específico de launcher Linux ignorado no Windows. Eles cobrem proxy, autenticação, persistência por pasta, importação idempotente sem segredos, navegação com um único iframe, agrupamento de módulos e as funções anteriores. A interface 0.5 também foi aberta no navegador integrado do Codex e manteve exatamente um iframe ao trocar de tela. Consulte `TESTES.txt`. A integração continua sujeita aos controles do host e não garante preview de toda aplicação externa.

Checklist manual: verificar versão 0.5, conexão do frontend, troca de rota mantendo um único preview, agrupamento do seletor, perfil por tela, exportação/importação sem credenciais, tela cheia, Ctrl+roda, botão central, pin/editar/resolver comentário, seleção e salvamento de arquivo, retorno ao canvas e reabertura da instância. Se houver falha, registrar URL do frontend (sem token), texto do diagnóstico e versão do Codex.

Documentação oficial: https://developers.openai.com/plugins/build/app-quickstart e https://developers.openai.com/plugins/build/extensions.
