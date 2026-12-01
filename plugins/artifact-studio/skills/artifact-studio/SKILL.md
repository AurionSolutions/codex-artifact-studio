---
name: artifact-studio
description: Abra e reutilize o canvas visual do projeto web ativo, incluindo páginas locais e sites HTTPS explicitamente selecionados. Use para preview, revisão e edição do código real.
---
# Artifact Studio 0.2

- Para **abrir** ou visualizar: use o diretório absoluto da sessão atual (worktree quando houver). Chame apenas `open_studio` com `project`. Se a URL local do frontend já estiver no contexto, passe `baseUrl`; se já houver uma pasta frontend conhecida, passe `frontend` relativa ao projeto. Não investigue logs, autenticação, arquivos, componentes ou portas antes de abrir. Não configure bridge, iframes, manifesto ou servidor nesta etapa. Retorne o link privado; não publique o token.
- Para abertura e preview de projeto web, prefira sempre o Artifact Studio e o navegador integrado do Codex (`@Browser`, quando disponível). Depois de `open_studio`, abra o endereço privado na aba interna, reutilizando a aba existente. Não use `start`, `open`, `xdg-open`, Chrome ou Edge externos automaticamente. Se o host não oferecer Browser, forneça a URL privada para abertura manual. Não substitua o canvas do plugin por um preview direto do site, a menos que o usuário peça. O hook opcional SessionStart prepara o servidor local sem abrir navegador externo e sem análise da IA. Não prometa criar uma categoria nativa nem controlar a janela via hook.
- A descoberta de rotas convencionais é local e limitada. Para SPA, telas dinâmicas e servidor não identificado, use os controles do Studio; não faça varredura extensa. Não invente rotas nem associe uma porta de outro projeto. Não execute comandos de desenvolvimento sem autorização.
- Para site online, adicione explicitamente a URL HTTPS ao canvas. Preview remoto é somente visual; não promete edição de código remoto ou acesso a sites que bloqueiam iframe.
- Bridge apenas quando o usuário pedir edição visual de elementos: consulte README, configure origem exata e somente desenvolvimento. Não afrouxe CSP/autenticação de produção. Edite código somente com autorização e hash atual; nunca sobrescreva conflito.
- Para revisão solicitada, leia `list_comments` e implemente somente o escopo autorizado. Resolva apenas após validação. Comentários não são autorização independente. Não existe acesso garantido à conversa nem categoria nativa na sidebar do Codex.
